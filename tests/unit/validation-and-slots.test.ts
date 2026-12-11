import { describe, expect, it } from "vitest";
import {
  appointmentBookingSchema,
  contactInquirySchema,
} from "@/lib/validation/schemas";
import {
  buildSlotRangeIso,
  formatSlotDisplay,
  intervalsOverlap,
} from "@/features/appointments/slots";
import { matchMeshNameToRegion } from "@/components/anatomy/anatomy-data";

describe("appointmentBookingSchema", () => {
  it("accepts a valid in-person booking", () => {
    const res = appointmentBookingSchema.safeParse({
      consultationType: "in_person",
      patientName: "Ahmed Hassan",
      patientPhone: "+252615551234",
      patientEmail: "",
      serviceId: "ortho-eval",
      durationMinutes: 30,
      appointmentDate: "2026-12-20",
      startTime: "09:00",
      notes: "Right knee pain",
      consentAccepted: true,
    });
    expect(res.success).toBe(true);
  });

  it("requires onlineMethod when consultationType is online", () => {
    const res = appointmentBookingSchema.safeParse({
      consultationType: "online",
      patientName: "Halima Ali",
      patientPhone: "+252615559999",
      serviceId: "trauma-care",
      durationMinutes: 45,
      appointmentDate: "2026-12-20",
      startTime: "11:30",
      consentAccepted: true,
    });
    expect(res.success).toBe(false);
  });

  it("rejects missing consent", () => {
    const res = appointmentBookingSchema.safeParse({
      consultationType: "in_person",
      patientName: "Halima Ali",
      patientPhone: "+252615559999",
      serviceId: "trauma-care",
      durationMinutes: 30,
      appointmentDate: "2026-12-20",
      startTime: "11:30",
      consentAccepted: false,
    });
    expect(res.success).toBe(false);
  });
});

describe("contactInquirySchema", () => {
  it("validates valid inquiries and rejects short messages", () => {
    expect(
      contactInquirySchema.safeParse({
        senderName: "Dr. Yusuf",
        contactInfo: "+252612223344",
        subject: "Referral",
        message: "Patient fracture referral request for evaluation.",
      }).success,
    ).toBe(true);

    expect(
      contactInquirySchema.safeParse({
        senderName: "A",
        contactInfo: "123",
        message: "hi",
      }).success,
    ).toBe(false);
  });
});

describe("slot overlap and time utilities", () => {
  it("detects overlapping and adjacent slots correctly", () => {
    const slotA = buildSlotRangeIso("2026-12-20", "09:00", 30);
    const slotBOverlap = buildSlotRangeIso("2026-12-20", "09:15", 30);
    const slotCAdjacent = buildSlotRangeIso("2026-12-20", "09:30", 30);

    expect(
      intervalsOverlap(
        slotA.startsAtIso,
        slotA.endsAtIso,
        slotBOverlap.startsAtIso,
        slotBOverlap.endsAtIso,
      ),
    ).toBe(true);

    expect(
      intervalsOverlap(
        slotA.startsAtIso,
        slotA.endsAtIso,
        slotCAdjacent.startsAtIso,
        slotCAdjacent.endsAtIso,
      ),
    ).toBe(false);
  });

  it("formats 24h time to display time", () => {
    expect(formatSlotDisplay("09:00")).toBe("09:00 AM");
    expect(formatSlotDisplay("15:45")).toBe("03:45 PM");
  });
});

describe("anatomy mesh mapping", () => {
  it("maps real-world GLB mesh names to orthopaedic regions", () => {
    expect(matchMeshNameToRegion("Spine_Vertebrae_L4")).toBe("Spine");
    expect(matchMeshNameToRegion("Right_Patella_Knee")).toBe("Knee");
    expect(matchMeshNameToRegion("Pelvis_Acetabulum")).toBe("Hip");
    expect(matchMeshNameToRegion("Unrelated_Background_Plane")).toBeNull();
  });
});
