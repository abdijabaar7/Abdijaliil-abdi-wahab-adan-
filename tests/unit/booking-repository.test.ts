import { describe, expect, it } from "vitest";
import {
  createAppointmentBooking,
  SlotConflictError,
  updateAppointmentAsAdmin,
} from "@/lib/data/clinical-repository";

describe("clinical repository booking conflict protection", () => {
  it("prevents overlapping bookings and supports admin confirmation", async () => {
    const testDate = "2028-06-18";
    const first = await createAppointmentBooking({
      consultationType: "in_person",
      patientName: "Test Patient One",
      patientPhone: "+252619001122",
      patientEmail: "",
      serviceId: "ortho-eval",
      durationMinutes: 45,
      appointmentDate: testDate,
      startTime: "10:30",
      notes: "Unit test booking",
      consentAccepted: true,
    });

    try {
      expect(first.status).toBe("pending");
      expect(first.referenceCode).toMatch(/^APT-\d{4}$/);

      // Competing overlapping request at 10:45
      await expect(
        createAppointmentBooking({
          consultationType: "online",
          onlineMethod: "video",
          patientName: "Test Patient Two",
          patientPhone: "+252619003344",
          patientEmail: "",
          serviceId: "trauma-care",
          durationMinutes: 30,
          appointmentDate: testDate,
          startTime: "10:45",
          notes: "",
          consentAccepted: true,
        }),
      ).rejects.toThrow(SlotConflictError);

      const updated = await updateAppointmentAsAdmin(
        first.id,
        { status: "confirmed" },
        "unit-test-admin@drabdijalil.local",
      );
      expect(updated?.status).toBe("confirmed");
    } finally {
      // Cancel so subsequent test runs remain idempotent
      await updateAppointmentAsAdmin(
        first.id,
        { status: "cancelled" },
        "unit-test-admin@drabdijalil.local",
      );
    }
  });
});
