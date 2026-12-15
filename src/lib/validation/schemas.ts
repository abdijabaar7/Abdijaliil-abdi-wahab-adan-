import { z } from "zod";

export const CONSULTATION_TYPES = ["in_person", "online"] as const;
export const ONLINE_METHODS = ["video", "voice", "whatsapp"] as const;
export const APPOINTMENT_STATUSES = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
] as const;
export const MESSAGE_STATUSES = ["new", "reviewed", "archived"] as const;
export const BOOKABLE_SERVICE_IDS = [
  "ortho-eval",
  "trauma-care",
  "knee-joint",
  "shoulder-hip",
] as const;

export const appointmentBookingSchema = z
  .object({
    consultationType: z.enum(CONSULTATION_TYPES),
    onlineMethod: z.enum(ONLINE_METHODS).optional(),
    patientName: z.string().trim().min(2).max(120),
    patientPhone: z.string().trim().min(7).max(20),
    patientEmail: z
      .string()
      .trim()
      .email()
      .optional()
      .or(z.literal("")),
    serviceId: z.enum(BOOKABLE_SERVICE_IDS),
    durationMinutes: z.union([z.literal(30), z.literal(45)]),
    appointmentDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
    startTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid time format"),
    notes: z.string().trim().max(500).optional().default(""),
    consentAccepted: z.literal(true),
  })
  .superRefine((val, ctx) => {
    if (val.consultationType === "online" && !val.onlineMethod) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["onlineMethod"],
        message: "Online consultation method is required",
      });
    }
  });

export type AppointmentBookingInput = z.infer<typeof appointmentBookingSchema>;

export const contactInquirySchema = z.object({
  senderName: z.string().trim().min(2).max(120),
  contactInfo: z.string().trim().min(5).max(120),
  subject: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(5).max(2000),
});

export type ContactInquiryInput = z.infer<typeof contactInquirySchema>;

export const appointmentAdminPatchSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
});

export const siteSettingsPatchSchema = z.object({
  clinicPhone: z.string().trim().max(60),
  clinicWhatsapp: z.string().trim().max(60),
  clinicAddress: z.string().trim().max(240),
  clinicHours: z.string().trim().max(180),
  timezone: z.string().trim().max(64),
  patientsAssistedLabel: z.string().trim().max(40),
  experienceYearsLabel: z.string().trim().max(40),
  patientRatingLabel: z.string().trim().max(40),
});
