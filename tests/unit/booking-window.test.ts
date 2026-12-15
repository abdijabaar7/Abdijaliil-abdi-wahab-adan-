import { describe, expect, it } from "vitest";
import {
  getBookingWindowError,
  getClinicToday,
  getNextOpenClinicDate,
  isClinicClosedDay,
} from "@/features/appointments/slots";
import { appointmentBookingSchema } from "@/lib/validation/schemas";

// 2026-12-15 10:00 in Mogadishu (UTC+3) = 07:00 UTC, a Tuesday
const NOW = new Date("2026-12-15T07:00:00Z");

describe("clinic booking window", () => {
  it("computes today in clinic time, not UTC", () => {
    // 22:30 UTC on the 15th is already the 16th in Mogadishu
    expect(getClinicToday(new Date("2026-12-15T22:30:00Z"))).toBe("2026-12-16");
    expect(getClinicToday(NOW)).toBe("2026-12-15");
  });

  it("treats Friday as closed and skips it for the next open day", () => {
    expect(isClinicClosedDay("2026-12-18")).toBe(true); // Friday
    expect(isClinicClosedDay("2026-12-19")).toBe(false); // Saturday
    // Thursday the 17th -> next open day is Saturday the 19th
    expect(getNextOpenClinicDate(new Date("2026-12-17T07:00:00Z"))).toBe("2026-12-19");
    expect(getNextOpenClinicDate(NOW)).toBe("2026-12-16");
  });

  it("rejects past slots, closed days and non-clinic times", () => {
    expect(getBookingWindowError("2026-12-14", "09:00", NOW)).toBe("PAST_SLOT");
    expect(getBookingWindowError("2026-12-15", "09:00", NOW)).toBe("PAST_SLOT");
    expect(getBookingWindowError("2026-12-15", "11:30", NOW)).toBeNull();
    expect(getBookingWindowError("2026-12-18", "09:00", NOW)).toBe("CLOSED_DAY");
    expect(getBookingWindowError("2026-12-16", "02:00", NOW)).toBe("INVALID_SLOT");
    expect(getBookingWindowError("2026-12-16", "09:00", NOW)).toBeNull();
  });

  it("rejects unknown service ids", () => {
    const res = appointmentBookingSchema.safeParse({
      consultationType: "in_person",
      patientName: "Ahmed Hassan",
      patientPhone: "+252615551234",
      serviceId: "not-a-service",
      durationMinutes: 30,
      appointmentDate: "2026-12-20",
      startTime: "09:00",
      consentAccepted: true,
    });
    expect(res.success).toBe(false);
  });
});
