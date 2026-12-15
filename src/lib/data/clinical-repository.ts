import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  buildSlotRangeIso,
  DEFAULT_CLINIC_SLOTS,
  getBookingWindowError,
  intervalsOverlap,
} from "@/features/appointments/slots";
import type {
  AppointmentBookingInput,
  ContactInquiryInput,
} from "@/lib/validation/schemas";

export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type MessageStatus = "new" | "reviewed" | "archived";

export interface AppointmentRecord {
  id: string;
  referenceCode: string;
  consultationType: "in_person" | "online";
  onlineMethod: "video" | "voice" | "whatsapp" | null;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  serviceId: string;
  serviceName: string;
  durationMinutes: 30 | 45;
  appointmentDate: string;
  startTime: string;
  startsAt: string;
  endsAt: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface ContactMessageRecord {
  id: string;
  senderName: string;
  contactInfo: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export interface ServiceRecord {
  id: string;
  slug: string;
  titleEn: string;
  titleSo: string;
  active: boolean;
}

export interface TestimonialRecord {
  id: string;
  quoteEn: string;
  quoteSo: string;
  authorLabel: string;
  consentVerified: boolean;
  published: boolean;
}

export interface SiteSettingsRecord {
  clinicPhone: string;
  clinicWhatsapp: string;
  clinicAddress: string;
  clinicHours: string;
  timezone: string;
  patientsAssistedLabel: string;
  experienceYearsLabel: string;
  patientRatingLabel: string;
}

export interface AuditLogRecord {
  id: string;
  actor: string;
  action: string;
  target: string;
  createdAt: string;
}

interface DemoStoreState {
  appointments: AppointmentRecord[];
  messages: ContactMessageRecord[];
  services: ServiceRecord[];
  testimonials: TestimonialRecord[];
  settings: SiteSettingsRecord;
  auditLogs: AuditLogRecord[];
}

const SERVICE_NAMES: Record<string, string> = {
  "ortho-eval": "Orthopaedic Evaluation",
  "trauma-care": "Trauma & Fracture Care",
  "knee-joint": "Knee & Joint Care",
  "shoulder-hip": "Shoulder & Hip Care",
};

const STORE_FILE = path.join(
  process.cwd(),
  ".next",
  "cache",
  "dr-abdijalil-demo-store.json",
);

function createInitialDemoState(): DemoStoreState {
  const sampleDate = "2026-12-14";
  const s1 = buildSlotRangeIso(sampleDate, "09:00", 30);
  const s2 = buildSlotRangeIso(sampleDate, "11:30", 45);
  return {
    appointments: [
      {
        id: "demo-apt-1042",
        referenceCode: "APT-1042",
        consultationType: "in_person",
        onlineMethod: null,
        patientName: "Sample Patient A (Demo)",
        patientPhone: "+252 61 000 0001",
        patientEmail: "",
        serviceId: "knee-joint",
        serviceName: "Knee & Joint Care",
        durationMinutes: 30,
        appointmentDate: sampleDate,
        startTime: "09:00",
        startsAt: s1.startsAtIso,
        endsAt: s1.endsAtIso,
        notes: "Demo seed record — replace in production",
        status: "pending",
        createdAt: "2026-12-12T08:00:00.000Z",
      },
      {
        id: "demo-apt-1041",
        referenceCode: "APT-1041",
        consultationType: "online",
        onlineMethod: "video",
        patientName: "Sample Patient B (Demo)",
        patientPhone: "+252 61 000 0002",
        patientEmail: "",
        serviceId: "trauma-care",
        serviceName: "Trauma & Fracture Care",
        durationMinutes: 45,
        appointmentDate: sampleDate,
        startTime: "11:30",
        startsAt: s2.startsAtIso,
        endsAt: s2.endsAtIso,
        notes: "Demo seed record — replace in production",
        status: "confirmed",
        createdAt: "2026-12-11T14:30:00.000Z",
      },
    ],
    messages: [
      {
        id: "demo-msg-1",
        senderName: "Sample Referring Clinician (Demo)",
        contactInfo: "+252 61 000 0099",
        subject: "Orthopaedic referral coordination",
        message: "Demo sample inquiry — replace with live patient/clinician inquiries.",
        status: "new",
        createdAt: "2026-12-12T07:15:00.000Z",
      },
    ],
    services: [
      {
        id: "srv-1",
        slug: "ortho-eval",
        titleEn: "Orthopaedic Evaluation",
        titleSo: "Qiimeynta Lafaha",
        active: true,
      },
      {
        id: "srv-2",
        slug: "trauma-care",
        titleEn: "Trauma & Fracture Care",
        titleSo: "Daryeelka Dhaawaca & Jabka",
        active: true,
      },
      {
        id: "srv-3",
        slug: "knee-joint",
        titleEn: "Knee & Joint Care",
        titleSo: "Daryeelka Jilibka & Kala-goysyada",
        active: true,
      },
      {
        id: "srv-4",
        slug: "shoulder-hip",
        titleEn: "Shoulder & Hip Care",
        titleSo: "Daryeelka Garabka & Miskaha",
        active: true,
      },
    ],
    testimonials: [
      {
        id: "test-1",
        quoteEn:
          "Dr. Abdijalil showed me genuine care and patience. He explained my condition and treatment pathway in detail.",
        quoteSo:
          "Dr. Abdijalil wuxuu ii muujiyey daryeel iyo dulqaad. Wuxuu si faahfaahsan iigu sharaxay xaaladdayda iyo habka daaweynta.",
        authorLabel: "Axmed Maxamed",
        consentVerified: true,
        published: true,
      },
      {
        id: "test-2",
        quoteEn:
          "I am very satisfied with the consultation and the warm welcome. I received a clear explanation and helpful guidance.",
        quoteSo:
          "Waxaan aad ugu qanacsanahay la-talinta iyo sida wanaagsan ee la ii soo dhoweeyay. Waxaan helay sharaxaad cad iyo talooyin waxtar leh.",
        authorLabel: "Faadumo Cali",
        consentVerified: true,
        published: true,
      },
    ],
    settings: {
      clinicPhone: "+252 61 9515497",
      clinicWhatsapp: "+252 61 9515497",
      clinicAddress: "Yaqshid / Towfiiq, Mogadishu, Somalia",
      clinicHours: "Saturday – Thursday, 8:00 AM – 4:30 PM",
      timezone: "Africa/Mogadishu",
      patientsAssistedLabel: "1,000+",
      experienceYearsLabel: "2+",
      patientRatingLabel: "4.5/5",
    },
    auditLogs: [
      {
        id: "audit-1",
        actor: "system-seed",
        action: "initialized_demo_store",
        target: "clinical_portal",
        createdAt: "2026-12-12T00:00:00.000Z",
      },
    ],
  };
}

let inMemoryFallback: DemoStoreState | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

async function withStoreLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(fn, fn);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function readDemoStore(): Promise<DemoStoreState> {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    return JSON.parse(raw) as DemoStoreState;
  } catch {
    if (!inMemoryFallback) {
      inMemoryFallback = createInitialDemoState();
    }
    try {
      await fs.mkdir(path.dirname(STORE_FILE), { recursive: true });
      await fs.writeFile(STORE_FILE, JSON.stringify(inMemoryFallback, null, 2), "utf8");
    } catch {
      // Non-writable filesystem fallback keeps inMemoryFallback
    }
    return inMemoryFallback;
  }
}

async function writeDemoStore(state: DemoStoreState): Promise<void> {
  inMemoryFallback = state;
  try {
    await fs.mkdir(path.dirname(STORE_FILE), { recursive: true });
    await fs.writeFile(STORE_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Non-writable filesystem fallback
  }
}

export class SlotConflictError extends Error {
  constructor(message = "Appointment slot conflicts with an existing booking") {
    super(message);
    this.name = "SlotConflictError";
  }
}

export async function getAvailableSlotsForDate(
  appointmentDate: string,
  durationMinutes: 30 | 45 = 30,
): Promise<Array<{ time: string; available: boolean }>> {
  if (isSupabaseConfigured()) {
    const sb = createServiceRoleSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from("appointments")
        .select("starts_at, ends_at, status")
        .eq("appointment_date", appointmentDate)
        .in("status", ["pending", "confirmed"]);

      if (error) throw new Error(error.message);

      const active = data ?? [];
      return DEFAULT_CLINIC_SLOTS.map((slot) => {
        const range = buildSlotRangeIso(appointmentDate, slot, durationMinutes);
        const conflict = active.some((row) =>
          intervalsOverlap(range.startsAtIso, range.endsAtIso, row.starts_at, row.ends_at),
        );
        const bookable = getBookingWindowError(appointmentDate, slot) === null;
        return { time: slot, available: bookable && !conflict };
      });
    }
  }

  const store = await readDemoStore();
  const active = store.appointments.filter(
    (a) =>
      a.appointmentDate === appointmentDate &&
      (a.status === "pending" || a.status === "confirmed"),
  );

  return DEFAULT_CLINIC_SLOTS.map((slot) => {
    const range = buildSlotRangeIso(appointmentDate, slot, durationMinutes);
    const conflict = active.some((row) =>
      intervalsOverlap(range.startsAtIso, range.endsAtIso, row.startsAt, row.endsAt),
    );
    const bookable = getBookingWindowError(appointmentDate, slot) === null;
    return { time: slot, available: bookable && !conflict };
  });
}

export async function createAppointmentBooking(
  input: AppointmentBookingInput,
): Promise<AppointmentRecord> {
  const { startsAtIso, endsAtIso } = buildSlotRangeIso(
    input.appointmentDate,
    input.startTime,
    input.durationMinutes,
  );
  const referenceCode = `APT-${crypto.randomInt(2000, 9999)}`;
  const serviceName = SERVICE_NAMES[input.serviceId] ?? input.serviceId;

  if (isSupabaseConfigured()) {
    const sb = createServiceRoleSupabaseClient();
    if (sb) {
      // Upsert patient by phone
      const { data: patientData, error: patientErr } = await sb
        .from("patients")
        .upsert(
          {
            full_name: input.patientName,
            phone: input.patientPhone,
            email: input.patientEmail || null,
          },
          { onConflict: "phone" },
        )
        .select("id")
        .single();

      if (patientErr || !patientData) {
        throw new Error(patientErr?.message || "Failed to record patient");
      }

      const { data: aptData, error: aptErr } = await sb
        .from("appointments")
        .insert({
          reference_code: referenceCode,
          patient_id: patientData.id,
          consultation_type: input.consultationType,
          online_method: input.consultationType === "online" ? input.onlineMethod ?? null : null,
          service_slug: input.serviceId,
          service_name: serviceName,
          duration_minutes: input.durationMinutes,
          appointment_date: input.appointmentDate,
          start_time: input.startTime,
          starts_at: startsAtIso,
          notes: input.notes || null,
          status: "pending",
          channel: "web",
        })
        .select("*")
        .single();

      if (aptErr) {
        if (aptErr.code === "23P01" || aptErr.message.toLowerCase().includes("overlap")) {
          throw new SlotConflictError();
        }
        throw new Error(aptErr.message);
      }

      return {
        id: aptData.id,
        referenceCode: aptData.reference_code,
        consultationType: aptData.consultation_type,
        onlineMethod: aptData.online_method,
        patientName: input.patientName,
        patientPhone: input.patientPhone,
        patientEmail: input.patientEmail || "",
        serviceId: input.serviceId,
        serviceName,
        durationMinutes: input.durationMinutes,
        appointmentDate: input.appointmentDate,
        startTime: input.startTime,
        startsAt: aptData.starts_at,
        endsAt: aptData.ends_at,
        notes: input.notes || "",
        status: aptData.status,
        createdAt: aptData.created_at,
      };
    }
  }

  return withStoreLock(async () => {
    const store = await readDemoStore();
    const conflict = store.appointments.some(
      (existing) =>
        (existing.status === "pending" || existing.status === "confirmed") &&
        intervalsOverlap(startsAtIso, endsAtIso, existing.startsAt, existing.endsAt),
    );

    if (conflict) {
      throw new SlotConflictError();
    }

    const record: AppointmentRecord = {
      id: `apt-${crypto.randomUUID()}`,
      referenceCode,
      consultationType: input.consultationType,
      onlineMethod: input.consultationType === "online" ? input.onlineMethod ?? null : null,
      patientName: input.patientName,
      patientPhone: input.patientPhone,
      patientEmail: input.patientEmail || "",
      serviceId: input.serviceId,
      serviceName,
      durationMinutes: input.durationMinutes,
      appointmentDate: input.appointmentDate,
      startTime: input.startTime,
      startsAt: startsAtIso,
      endsAt: endsAtIso,
      notes: input.notes || "",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    store.appointments.unshift(record);
    await writeDemoStore(store);
    return record;
  });
}

export async function createContactInquiry(
  input: ContactInquiryInput,
): Promise<ContactMessageRecord> {
  if (isSupabaseConfigured()) {
    const sb = createServiceRoleSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from("contact_messages")
        .insert({
          sender_name: input.senderName,
          contact_info: input.contactInfo,
          subject: input.subject || null,
          message: input.message,
          status: "new",
        })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return {
        id: data.id,
        senderName: data.sender_name,
        contactInfo: data.contact_info,
        subject: data.subject || "",
        message: data.message,
        status: data.status,
        createdAt: data.created_at,
      };
    }
  }

  return withStoreLock(async () => {
    const store = await readDemoStore();
    const record: ContactMessageRecord = {
      id: `msg-${crypto.randomUUID()}`,
      senderName: input.senderName,
      contactInfo: input.contactInfo,
      subject: input.subject || "",
      message: input.message,
      status: "new",
      createdAt: new Date().toISOString(),
    };
    store.messages.unshift(record);
    await writeDemoStore(store);
    return record;
  });
}

export async function getAdminPortalSnapshot(): Promise<DemoStoreState> {
  if (isSupabaseConfigured()) {
    const sb = createServiceRoleSupabaseClient();
    if (sb) {
      const [apts, msgs, services, testimonials, settings, audits] = await Promise.all([
        sb
          .from("appointments")
          .select("*, patients(full_name, phone, email)")
          .order("starts_at", { ascending: false })
          .limit(100),
        sb
          .from("contact_messages")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
        sb.from("services").select("*").order("sort_order", { ascending: true }),
        sb.from("testimonials").select("*").order("created_at", { ascending: false }),
        sb.from("site_settings").select("*").limit(1).maybeSingle(),
        sb.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(25),
      ]);

      const defaults = createInitialDemoState();
      return {
        appointments: (apts.data ?? []).map((row) => ({
          id: row.id,
          referenceCode: row.reference_code,
          consultationType: row.consultation_type,
          onlineMethod: row.online_method,
          patientName: row.patients?.full_name ?? "Patient",
          patientPhone: row.patients?.phone ?? "",
          patientEmail: row.patients?.email ?? "",
          serviceId: row.service_slug,
          serviceName: row.service_name,
          durationMinutes: row.duration_minutes,
          appointmentDate: row.appointment_date,
          startTime: row.start_time,
          startsAt: row.starts_at,
          endsAt: row.ends_at,
          notes: row.notes ?? "",
          status: row.status,
          createdAt: row.created_at,
        })),
        messages: (msgs.data ?? []).map((m) => ({
          id: m.id,
          senderName: m.sender_name,
          contactInfo: m.contact_info,
          subject: m.subject ?? "",
          message: m.message,
          status: m.status,
          createdAt: m.created_at,
        })),
        services:
          services.data && services.data.length > 0
            ? services.data.map((s) => ({
                id: s.id,
                slug: s.slug,
                titleEn: s.title_en,
                titleSo: s.title_so,
                active: s.is_active,
              }))
            : defaults.services,
        testimonials:
          testimonials.data && testimonials.data.length > 0
            ? testimonials.data.map((t) => ({
                id: t.id,
                quoteEn: t.quote_en,
                quoteSo: t.quote_so,
                authorLabel: t.author_label,
                consentVerified: t.consent_verified,
                published: t.is_published,
              }))
            : defaults.testimonials,
        settings: settings.data
          ? {
              clinicPhone: settings.data.clinic_phone,
              clinicWhatsapp: settings.data.clinic_whatsapp,
              clinicAddress: settings.data.clinic_address,
              clinicHours: settings.data.clinic_hours,
              timezone: settings.data.timezone,
              patientsAssistedLabel: settings.data.patients_assisted_label,
              experienceYearsLabel: settings.data.experience_years_label,
              patientRatingLabel: settings.data.patient_rating_label,
            }
          : defaults.settings,
        auditLogs: (audits.data ?? []).map((a) => ({
          id: a.id,
          actor: a.actor_email,
          action: a.action,
          target: a.target_ref,
          createdAt: a.created_at,
        })),
      };
    }
  }

  return readDemoStore();
}

export async function updateAppointmentAsAdmin(
  id: string,
  patch: {
    status?: AppointmentStatus;
    appointmentDate?: string;
    startTime?: string;
  },
  actorEmail: string,
): Promise<AppointmentRecord | null> {
  if (isSupabaseConfigured()) {
    const sb = createServiceRoleSupabaseClient();
    if (sb) {
      const { data: current } = await sb
        .from("appointments")
        .select("*")
        .eq("id", id)
        .single();
      if (!current) return null;

      const nextDate = patch.appointmentDate ?? current.appointment_date;
      const nextTime = patch.startTime ?? current.start_time;
      const { startsAtIso } = buildSlotRangeIso(
        nextDate,
        nextTime,
        current.duration_minutes,
      );

      const { data: updated, error } = await sb
        .from("appointments")
        .update({
          status: patch.status ?? current.status,
          appointment_date: nextDate,
          start_time: nextTime,
          starts_at: startsAtIso,
        })
        .eq("id", id)
        .select("*, patients(full_name, phone, email)")
        .single();

      if (error) {
        if (error.code === "23P01") throw new SlotConflictError();
        throw new Error(error.message);
      }

      await sb.from("audit_logs").insert({
        actor_email: actorEmail,
        action: `appointment_${patch.status ?? "updated"}`,
        target_ref: updated.reference_code,
      });

      return {
        id: updated.id,
        referenceCode: updated.reference_code,
        consultationType: updated.consultation_type,
        onlineMethod: updated.online_method,
        patientName: updated.patients?.full_name ?? "Patient",
        patientPhone: updated.patients?.phone ?? "",
        patientEmail: updated.patients?.email ?? "",
        serviceId: updated.service_slug,
        serviceName: updated.service_name,
        durationMinutes: updated.duration_minutes,
        appointmentDate: updated.appointment_date,
        startTime: updated.start_time,
        startsAt: updated.starts_at,
        endsAt: updated.ends_at,
        notes: updated.notes ?? "",
        status: updated.status,
        createdAt: updated.created_at,
      };
    }
  }

  return withStoreLock(async () => {
    const store = await readDemoStore();
    const target = store.appointments.find((a) => a.id === id);
    if (!target) return null;

    if (patch.appointmentDate || patch.startTime) {
      const nextDate = patch.appointmentDate ?? target.appointmentDate;
      const nextTime = patch.startTime ?? target.startTime;
      const { startsAtIso, endsAtIso } = buildSlotRangeIso(
        nextDate,
        nextTime,
        target.durationMinutes,
      );
      const conflict = store.appointments.some(
        (other) =>
          other.id !== id &&
          (other.status === "pending" || other.status === "confirmed") &&
          intervalsOverlap(startsAtIso, endsAtIso, other.startsAt, other.endsAt),
      );
      if (conflict) throw new SlotConflictError();
      target.appointmentDate = nextDate;
      target.startTime = nextTime;
      target.startsAt = startsAtIso;
      target.endsAt = endsAtIso;
    }

    if (patch.status) {
      target.status = patch.status;
    }

    store.auditLogs.unshift({
      id: `audit-${crypto.randomUUID()}`,
      actor: actorEmail,
      action: `appointment_${patch.status ?? "updated"}`,
      target: target.referenceCode,
      createdAt: new Date().toISOString(),
    });

    await writeDemoStore(store);
    return target;
  });
}

export async function updateContactMessageStatusAsAdmin(
  id: string,
  status: MessageStatus,
  actorEmail: string,
): Promise<ContactMessageRecord | null> {
  if (isSupabaseConfigured()) {
    const sb = createServiceRoleSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from("contact_messages")
        .update({ status })
        .eq("id", id)
        .select("*")
        .single();
      if (error || !data) return null;
      await sb.from("audit_logs").insert({
        actor_email: actorEmail,
        action: `message_${status}`,
        target_ref: id,
      });
      return {
        id: data.id,
        senderName: data.sender_name,
        contactInfo: data.contact_info,
        subject: data.subject ?? "",
        message: data.message,
        status: data.status,
        createdAt: data.created_at,
      };
    }
  }

  return withStoreLock(async () => {
    const store = await readDemoStore();
    const target = store.messages.find((m) => m.id === id);
    if (!target) return null;
    target.status = status;
    store.auditLogs.unshift({
      id: `audit-${crypto.randomUUID()}`,
      actor: actorEmail,
      action: `message_${status}`,
      target: target.senderName,
      createdAt: new Date().toISOString(),
    });
    await writeDemoStore(store);
    return target;
  });
}

export async function updateSiteSettingsAsAdmin(
  settings: SiteSettingsRecord,
  actorEmail: string,
): Promise<SiteSettingsRecord> {
  if (isSupabaseConfigured()) {
    const sb = createServiceRoleSupabaseClient();
    if (sb) {
      const { error: settingsErr } = await sb.from("site_settings").upsert({
        id: 1,
        clinic_phone: settings.clinicPhone,
        clinic_whatsapp: settings.clinicWhatsapp,
        clinic_address: settings.clinicAddress,
        clinic_hours: settings.clinicHours,
        timezone: settings.timezone,
        patients_assisted_label: settings.patientsAssistedLabel,
        experience_years_label: settings.experienceYearsLabel,
        patient_rating_label: settings.patientRatingLabel,
      });
      if (settingsErr) throw new Error(settingsErr.message);
      await sb.from("audit_logs").insert({
        actor_email: actorEmail,
        action: "settings_updated",
        target_ref: "site_settings",
      });
      return settings;
    }
  }

  return withStoreLock(async () => {
    const store = await readDemoStore();
    store.settings = settings;
    store.auditLogs.unshift({
      id: `audit-${crypto.randomUUID()}`,
      actor: actorEmail,
      action: "settings_updated",
      target: "site_settings",
      createdAt: new Date().toISOString(),
    });
    await writeDemoStore(store);
    return settings;
  });
}
