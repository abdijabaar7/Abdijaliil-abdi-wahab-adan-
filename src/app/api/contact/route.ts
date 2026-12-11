import { NextResponse, type NextRequest } from "next/server";
import { contactInquirySchema } from "@/lib/validation/schemas";
import { createContactInquiry } from "@/lib/data/clinical-repository";
import { checkRateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`contact:${clientIp}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please try again shortly." },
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

  const parsed = contactInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    const created = await createContactInquiry(parsed.data);
    return NextResponse.json(
      { id: created.id, status: created.status },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit contact message" },
      { status: 500 },
    );
  }
}
