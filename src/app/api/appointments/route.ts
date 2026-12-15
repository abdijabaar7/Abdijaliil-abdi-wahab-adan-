import { NextResponse, type NextRequest } from "next/server";
import { appointmentBookingSchema } from "@/lib/validation/schemas";
import {
  createAppointmentBooking,
  SlotConflictError,
} from "@/lib/data/clinical-repository";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { getBookingWindowError } from "@/features/appointments/slots";

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`booking:${clientIp}`, 12, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many booking attempts. Please wait and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = appointmentBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const windowError = getBookingWindowError(
    parsed.data.appointmentDate,
    parsed.data.startTime,
  );
  if (windowError) {
    return NextResponse.json(
      { error: "Selected time is not bookable", code: windowError },
      { status: 400 },
    );
  }

  try {
    const record = await createAppointmentBooking(parsed.data);
    return NextResponse.json(
      {
        appointment: {
          id: record.id,
          referenceCode: record.referenceCode,
          status: record.status,
          consultationType: record.consultationType,
          onlineMethod: record.onlineMethod,
          serviceName: record.serviceName,
          durationMinutes: record.durationMinutes,
          appointmentDate: record.appointmentDate,
          startTime: record.startTime,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof SlotConflictError) {
      return NextResponse.json(
        { error: "Time slot already reserved", code: "SLOT_CONFLICT" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Unable to complete booking request" },
      { status: 500 },
    );
  }
}
