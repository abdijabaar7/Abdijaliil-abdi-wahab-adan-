import { NextResponse, type NextRequest } from "next/server";
import { getAvailableSlotsForDate } from "@/lib/data/clinical-repository";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const durationParam = request.nextUrl.searchParams.get("duration");
  const duration: 30 | 45 = durationParam === "45" ? 45 : 30;

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Valid date query parameter (YYYY-MM-DD) is required" },
      { status: 400 },
    );
  }

  try {
    const slots = await getAvailableSlotsForDate(date, duration);
    return NextResponse.json({ date, durationMinutes: duration, slots });
  } catch {
    return NextResponse.json(
      { error: "Failed to retrieve available slots" },
      { status: 500 },
    );
  }
}
