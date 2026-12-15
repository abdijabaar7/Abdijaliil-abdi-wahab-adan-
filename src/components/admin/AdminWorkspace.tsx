"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageCircle,
  Monitor,
  Moon,
  MoreHorizontal,
  Phone,
  Search,
  Settings,
  Star,
  Stethoscope,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/messages";
import type {
  AppointmentRecord,
  AppointmentStatus,
  AuditLogRecord,
  ContactMessageRecord,
  ServiceRecord,
  SiteSettingsRecord,
  TestimonialRecord,
} from "@/lib/data/clinical-repository";
import {
  DEFAULT_CLINIC_SLOTS,
  formatSlotDisplay,
  getClinicToday,
} from "@/features/appointments/slots";

type AdminTab =
  | "overview"
  | "appointments"
  | "patients"
  | "schedule"
  | "services"
  | "testimonials"
  | "gallery"
  | "messages"
  | "settings";

interface AdminWorkspaceProps {
  adminEmail: string;
  adminRole: "admin" | "demo";
  initialData: {
    appointments: AppointmentRecord[];
    messages: ContactMessageRecord[];
    services: ServiceRecord[];
    testimonials: TestimonialRecord[];
    settings: SiteSettingsRecord;
    auditLogs: AuditLogRecord[];
  };
}

/* ------------------------------------------------------------------ */
/* Copy used only by the dashboard                                      */
/* ------------------------------------------------------------------ */

const COPY = {
  en: {
    greeting: ["Good morning", "Good afternoon", "Good evening"],
    today: "Today",
    appointmentsToday: "appointments today",
    pendingReview: "awaiting confirmation",
    reviewPending: "Review pending",
    upcoming: "Upcoming appointments",
    noUpcoming: "No upcoming appointments.",
    viewAll: "View all",
    recentActivity: "Recent activity",
    more: "More",
    call: "Call",
    all: "All",
    close: "Close",
    bookings: "bookings",
    clinicHours: "Clinic hours",
    timezone: "Timezone",
    clinicSlots: "Appointment slots",
    closedFriday: "Closed on Fridays",
    dailyWork: "Daily work",
    website: "Website",
    consentYes: "Consent verified",
    consentNo: "Consent missing",
    published: "Published",
    hidden: "Hidden",
    inPerson: "In-person",
    online: "Online",
    demoMode: "Demo mode",
    confirmCancel: "Cancel this appointment?",
    actionFailed: "Action failed. Please try again.",
    settingsFailed: "Could not save settings.",
    noMessages: "No messages yet.",
    noPatients: "No patients yet.",
    messageStatus: { new: "New", reviewed: "Reviewed", archived: "Archived" },
    fields: {
      clinicPhone: "Clinic phone",
      clinicWhatsapp: "Clinic WhatsApp",
      clinicAddress: "Clinic address",
      clinicHours: "Clinic hours",
      patientsAssistedLabel: "Patients assisted",
      experienceYearsLabel: "Years of experience",
      patientRatingLabel: "Patient rating",
    },
    assets: [
      ["Doctor portrait", "/images/dr-abdijalil-portrait.png"],
      ["Surgical training photos (3)", "/images/training-hip-knee-1.jpg … 3.jpg"],
      ["3D skeleton model", "/models/human-skeleton-v1.glb"],
    ],
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  },
  so: {
    greeting: ["Subax wanaagsan", "Galab wanaagsan", "Fiid wanaagsan"],
    today: "Maanta",
    appointmentsToday: "ballan maanta",
    pendingReview: "sugaya xaqiijin",
    reviewPending: "Eeg kuwa sugaya",
    upcoming: "Ballamaha soo socda",
    noUpcoming: "Ma jiraan ballamo soo socda.",
    viewAll: "Dhammaan eeg",
    recentActivity: "Dhaqdhaqaaqa u dambeeyay",
    more: "Wax kale",
    call: "Wac",
    all: "Dhammaan",
    close: "Xir",
    bookings: "ballan",
    clinicHours: "Saacadaha rugta",
    timezone: "Waqtiga",
    clinicSlots: "Waqtiyada ballamaha",
    closedFriday: "Jimcaha waa xiran yahay",
    dailyWork: "Shaqada maalinlaha",
    website: "Bogga",
    consentYes: "Ogolaansho la xaqiijiyay",
    consentNo: "Ogolaansho ma jiro",
    published: "La daabacay",
    hidden: "Qarsoon",
    inPerson: "Rugta",
    online: "Online",
    demoMode: "Habka tijaabada",
    confirmCancel: "Ma hubtaa inaad joojinayso ballantan?",
    actionFailed: "Ficilku wuu fashilmay. Fadlan mar kale isku day.",
    settingsFailed: "Dejinta lama kaydin karin.",
    noMessages: "Weli fariimo ma jiraan.",
    noPatients: "Weli bukaanno ma jiraan.",
    messageStatus: { new: "Cusub", reviewed: "La eegay", archived: "Kaydsan" },
    fields: {
      clinicPhone: "Telefoonka rugta",
      clinicWhatsapp: "WhatsApp-ka rugta",
      clinicAddress: "Cinwaanka rugta",
      clinicHours: "Saacadaha rugta",
      patientsAssistedLabel: "Bukaannada la caawiyay",
      experienceYearsLabel: "Sannadaha khibradda",
      patientRatingLabel: "Qiimeynta bukaanka",
    },
    assets: [
      ["Sawirka dhakhtarka", "/images/dr-abdijalil-portrait.png"],
      ["Sawirrada tababarka qalliinka (3)", "/images/training-hip-knee-1.jpg … 3.jpg"],
      ["Moodelka lafaha 3D", "/models/human-skeleton-v1.glb"],
    ],
    months: ["Jan", "Feb", "Mar", "Abr", "Maj", "Jun", "Luu", "Ogo", "Seb", "Okt", "Nof", "Des"],
    weekdays: ["Axad", "Isniin", "Talaado", "Arbaco", "Khamiis", "Jimce", "Sabti"],
  },
} as const;

type Copy = (typeof COPY)[Locale];

/* ------------------------------------------------------------------ */
/* Presentational helpers                                               */
/* ------------------------------------------------------------------ */

const STATUS_STYLES: Record<AppointmentStatus, { pill: string; bar: string; dot: string }> = {
  pending: {
    pill: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
    bar: "bg-amber-500",
    dot: "bg-amber-500",
  },
  confirmed: {
    pill: "bg-teal-100 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200",
    bar: "bg-primary-teal dark:bg-aqua-teal",
    dot: "bg-primary-teal dark:bg-aqua-teal",
  },
  completed: {
    pill: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
    bar: "bg-emerald-500",
    dot: "bg-emerald-500",
  },
  cancelled: {
    pill: "bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300",
    bar: "bg-rose-400",
    dot: "bg-rose-400",
  },
};

const CARD =
  "rounded-lg bg-surface-container border border-outline-variant shadow-[var(--ambient-shadow)]";
const ICON_TILE =
  "w-11 h-11 rounded-md bg-soft-mint text-primary-teal dark:bg-dark-tertiary dark:text-aqua-teal flex items-center justify-center shrink-0";
const FIELD =
  "w-full min-w-0 px-3.5 py-3 rounded-md border border-outline-variant bg-surface text-on-surface text-body-md focus:outline-none focus:ring-2 focus:ring-primary-teal/40 focus:border-primary-teal";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}

function phoneDigits(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

function dateParts(dateStr: string, t: Copy) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return {
    day: d.getUTCDate(),
    month: t.months[d.getUTCMonth()],
    weekday: t.weekdays[d.getUTCDay()],
    year: d.getUTCFullYear(),
  };
}

function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" }) {
  const dims = size === "sm" ? "w-9 h-9 text-label-md" : "w-11 h-11 text-label-lg";
  return (
    <div
      aria-hidden="true"
      className={`${dims} shrink-0 rounded-full bg-soft-mint text-primary-teal dark:bg-dark-tertiary dark:text-aqua-teal flex items-center justify-center font-headline`}
    >
      {initials(name)}
    </div>
  );
}

function CountBadge({ value, tone = "warning" }: { value: number; tone?: "warning" | "teal" }) {
  if (value <= 0) return null;
  const color =
    tone === "warning"
      ? "bg-amber-500 text-white"
      : "bg-aqua-teal text-deep-teal";
  return (
    <span
      className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] leading-5 font-semibold tabular-nums text-center ${color}`}
    >
      {value > 99 ? "99+" : value}
    </span>
  );
}

function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-headline text-title-lg text-on-surface">{title}</h2>
        {subtitle && <p className="text-body-sm text-on-surface-variant mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function StatusPill({ status, label }: { status: AppointmentStatus; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 rounded-full text-label-sm font-label ${STATUS_STYLES[status].pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_STYLES[status].dot}`} aria-hidden="true" />
      {label}
    </span>
  );
}

function ContactButtons({ phone, callLabel }: { phone: string; callLabel: string }) {
  const digits = phoneDigits(phone);
  return (
    <div className="flex gap-1.5 shrink-0">
      <a
        href={`tel:${digits}`}
        aria-label={`${callLabel} ${phone}`}
        className="w-9 h-9 rounded-full border border-outline-variant text-primary-teal dark:text-aqua-teal flex items-center justify-center hover:bg-soft-mint dark:hover:bg-dark-tertiary"
      >
        <Phone className="w-4 h-4" aria-hidden="true" />
      </a>
      <a
        href={`https://wa.me/${digits.replace(/^\+/, "")}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp ${phone}`}
        className="w-9 h-9 rounded-full border border-outline-variant text-emerald-600 dark:text-emerald-300 flex items-center justify-center hover:bg-emerald-50 dark:hover:bg-emerald-400/10"
      >
        <MessageCircle className="w-4 h-4" aria-hidden="true" />
      </a>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                       */
/* ------------------------------------------------------------------ */

export function AdminWorkspace({ adminEmail, adminRole, initialData }: AdminWorkspaceProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [locale, setLocale] = useState<Locale>("en");
  const dict = getDictionary(locale);
  const a = dict.admin;
  const t = COPY[locale];

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [moreOpen, setMoreOpen] = useState(false);
  const [appointments, setAppointments] = useState(initialData.appointments);
  const [messages, setMessages] = useState(initialData.messages);
  const [settings, setSettings] = useState(initialData.settings);
  const [auditLogs, setAuditLogs] = useState(initialData.auditLogs);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AppointmentStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [now] = useState(() => new Date());

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  /* ---------------- navigation ---------------- */

  const navItems: Record<AdminTab, { label: string; short: string; icon: typeof LayoutDashboard }> = {
    overview: { label: a.nav.overview, short: locale === "en" ? "Home" : a.nav.overview, icon: LayoutDashboard },
    appointments: {
      label: a.nav.appointments,
      short: locale === "en" ? "Bookings" : a.nav.appointments,
      icon: Calendar,
    },
    patients: { label: a.nav.patients, short: locale === "so" ? "Bukaanno" : a.nav.patients, icon: Users },
    schedule: { label: a.nav.schedule, short: a.nav.schedule, icon: Clock },
    messages: {
      label: a.nav.messages,
      short: a.nav.messages.split(" ")[locale === "en" ? 1 : 0] ?? a.nav.messages,
      icon: Mail,
    },
    services: { label: a.nav.services, short: a.nav.services, icon: Stethoscope },
    testimonials: { label: a.nav.testimonials, short: a.nav.testimonials, icon: Star },
    gallery: { label: a.nav.gallery, short: a.nav.gallery, icon: ImageIcon },
    settings: { label: a.nav.settings, short: a.nav.settings, icon: Settings },
  };
  const navGroups: Array<{ title: string; items: AdminTab[] }> = [
    { title: t.dailyWork, items: ["overview", "appointments", "patients", "schedule", "messages"] },
    { title: t.website, items: ["services", "testimonials", "gallery", "settings"] },
  ];
  const bottomTabs: AdminTab[] = ["overview", "appointments", "patients", "messages"];
  const moreTabs: AdminTab[] = ["schedule", "services", "testimonials", "gallery", "settings"];

  function goTo(tab: AdminTab) {
    setActiveTab(tab);
    setMoreOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openPending() {
    setStatusFilter("pending");
    goTo("appointments");
  }

  /* ---------------- derived data ---------------- */

  const statusCounts = useMemo(() => {
    const counts: Record<AppointmentStatus, number> = {
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const apt of appointments) counts[apt.status] += 1;
    return counts;
  }, [appointments]);

  const newMessagesCount = messages.filter((m) => m.status === "new").length;

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qDigits = q.replace(/\s+/g, "");
    return appointments.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.patientName.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.serviceName.toLowerCase().includes(q) ||
        (qDigits.length > 2 && item.patientPhone.replace(/\s+/g, "").includes(qDigits))
      );
    });
  }, [appointments, searchQuery, statusFilter]);

  const clinicToday = getClinicToday(now);
  const todayCount = appointments.filter(
    (x) =>
      x.appointmentDate === clinicToday && (x.status === "pending" || x.status === "confirmed"),
  ).length;

  const upcoming = useMemo(
    () =>
      appointments
        .filter(
          (x) =>
            (x.status === "pending" || x.status === "confirmed") &&
            new Date(x.startsAt).getTime() >= now.getTime(),
        )
        .sort((x, y) => new Date(x.startsAt).getTime() - new Date(y.startsAt).getTime())
        .slice(0, 5),
    [appointments, now],
  );

  const uniquePatients = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; email: string; count: number }>();
    for (const apt of appointments) {
      const existing = map.get(apt.patientPhone);
      if (existing) existing.count += 1;
      else
        map.set(apt.patientPhone, {
          name: apt.patientName,
          phone: apt.patientPhone,
          email: apt.patientEmail,
          count: 1,
        });
    }
    return Array.from(map.values());
  }, [appointments]);

  /* ---------------- formatting ---------------- */

  const clinicHour = (now.getUTCHours() + 3) % 24;
  const greeting = t.greeting[clinicHour < 12 ? 0 : clinicHour < 17 ? 1 : 2];
  const todayParts = dateParts(clinicToday, t);
  const todayLabel = `${todayParts.weekday}, ${todayParts.day} ${todayParts.month} ${todayParts.year}`;

  function consultationLabel(apt: AppointmentRecord) {
    return apt.consultationType === "in_person"
      ? t.inPerson
      : `${t.online} · ${apt.onlineMethod ?? "video"}`;
  }

  /* ---------------- actions ---------------- */

  async function handleStatusChange(id: string, nextStatus: AppointmentStatus) {
    if (nextStatus === "cancelled" && !window.confirm(t.confirmCancel)) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        setToast({ kind: "error", text: t.actionFailed });
        return;
      }
      const data = (await res.json()) as { appointment: AppointmentRecord };
      setAppointments((prev) => prev.map((row) => (row.id === id ? data.appointment : row)));
      setAuditLogs((prev) => [
        {
          id: `local-${Date.now()}`,
          actor: adminEmail,
          action: `appointment_${nextStatus}`,
          target: data.appointment.referenceCode,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setToast({
        kind: "ok",
        text: `${data.appointment.referenceCode} · ${a.appointmentsTable[nextStatus]}`,
      });
    } catch {
      setToast({ kind: "error", text: t.actionFailed });
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkMessageReviewed(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "reviewed" }),
      });
      if (!res.ok) {
        setToast({ kind: "error", text: t.actionFailed });
        return;
      }
      const data = (await res.json()) as { message: ContactMessageRecord };
      setMessages((prev) => prev.map((m) => (m.id === id ? data.message : m)));
    } catch {
      setToast({ kind: "error", text: t.actionFailed });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      setToast(
        res.ok
          ? { kind: "ok", text: a.sections.savedNotice }
          : { kind: "error", text: t.settingsFailed },
      );
    } catch {
      setToast({ kind: "error", text: t.settingsFailed });
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleSignOut() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  /* ---------------- render helpers ---------------- */

  function renderActions(apt: AppointmentRecord, compact = false) {
    const busy = busyId === apt.id;
    const canCancel = apt.status === "pending" || apt.status === "confirmed";
    if (!canCancel) return null;
    const base = `inline-flex items-center justify-center gap-1.5 rounded-md font-label disabled:opacity-50 btn-press ${
      compact ? "px-3 py-1.5 text-label-sm" : "flex-1 px-3 py-2.5 text-label-lg"
    }`;
    return (
      <div className={`flex gap-2 ${compact ? "" : "w-full"}`}>
        {apt.status === "pending" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => handleStatusChange(apt.id, "confirmed")}
            className={`${base} bg-primary-teal text-white hover:bg-secondary-teal`}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            {a.appointmentsTable.confirmAction}
          </button>
        )}
        {apt.status === "confirmed" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => handleStatusChange(apt.id, "completed")}
            className={`${base} bg-success text-on-success hover:opacity-90`}
          >
            <CalendarCheck className="w-4 h-4" aria-hidden="true" />
            {a.appointmentsTable.completeAction}
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => handleStatusChange(apt.id, "cancelled")}
          className={`${base} border border-outline-variant text-on-surface-variant hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-300`}
        >
          <X className="w-4 h-4" aria-hidden="true" />
          {a.appointmentsTable.cancelAction}
        </button>
      </div>
    );
  }

  function renderAppointmentCard(apt: AppointmentRecord) {
    const d = dateParts(apt.appointmentDate, t);
    return (
      <article key={apt.id} className={`${CARD} relative overflow-hidden`}>
        <span
          className={`absolute left-0 top-0 bottom-0 w-1 ${STATUS_STYLES[apt.status].bar}`}
          aria-hidden="true"
        />
        <div className="p-4 pl-5 flex flex-col gap-3.5">
          <div className="flex items-start gap-3">
            <Avatar name={apt.patientName} />
            <div className="min-w-0 flex-1">
              <p className="font-title text-title-md text-on-surface break-words leading-snug">
                {apt.patientName}
              </p>
              <p className="text-body-sm text-on-surface-variant tabular-nums">{apt.patientPhone}</p>
            </div>
            <StatusPill status={apt.status} label={a.appointmentsTable[apt.status]} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-md bg-surface-container-low px-3 py-2 min-w-0">
              <p className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{d.weekday}</span>
              </p>
              <p className="text-label-lg text-on-surface tabular-nums mt-0.5">
                {d.day} {d.month} {d.year}
              </p>
            </div>
            <div className="rounded-md bg-surface-container-low px-3 py-2 min-w-0">
              <p className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {apt.durationMinutes} min
              </p>
              <p className="text-label-lg text-on-surface tabular-nums mt-0.5">
                {formatSlotDisplay(apt.startTime)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 text-body-sm">
              <p className="text-on-surface font-medium break-words">{apt.serviceName}</p>
              <p className="text-on-surface-variant flex items-center gap-1.5 min-w-0">
                {apt.consultationType === "online" ? (
                  <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Stethoscope className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{consultationLabel(apt)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-mono-sm shrink-0">{apt.referenceCode}</span>
              </p>
            </div>
            <ContactButtons phone={apt.patientPhone} callLabel={t.call} />
          </div>

          {apt.notes && (
            <p className="text-body-sm text-on-surface-variant border-l-2 border-outline-variant pl-3 break-words">
              {apt.notes}
            </p>
          )}

          {renderActions(apt)}
        </div>
      </article>
    );
  }

  const localeSwitch = (
    <div className="inline-flex p-0.5 rounded-full bg-surface-container-low border border-outline-variant">
      {(["en", "so"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLocale(code)}
          aria-pressed={locale === code}
          className={`px-2.5 py-1 rounded-full text-label-sm font-label uppercase transition-colors ${
            locale === code ? "bg-primary-teal text-white" : "text-on-surface-variant"
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );

  const roundIconBtn =
    "relative w-9 h-9 rounded-full border border-outline-variant text-on-surface-variant flex items-center justify-center hover:text-on-surface btn-press";

  /* ------------------------------------------------------------------ */
  /* Render                                                               */
  /* ------------------------------------------------------------------ */

  return (
    <div className="min-h-screen bg-surface text-on-surface lg:flex">
      {/* ================= Desktop sidebar ================= */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen w-[272px] shrink-0 flex-col bg-deep-teal text-soft-mint">
        <div className="px-5 pt-6 pb-5 flex items-center gap-3 border-b border-white/10">
          <div className="w-10 h-10 rounded-lg bg-primary-teal text-white flex items-center justify-center font-headline text-title-md">
            AA
          </div>
          <div className="min-w-0">
            <p className="font-headline text-title-md leading-tight truncate">{dict.meta.doctorShort}</p>
            <p className="text-label-sm text-aqua-teal">{a.portalSubtitle}</p>
          </div>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-5">
          {navGroups.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-teal">
                {group.title}
              </p>
              {group.items.map((id) => {
                const Icon = navItems[id].icon;
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => goTo(id)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-body-sm font-medium text-left transition-colors ${
                      active
                        ? "bg-primary-teal text-white shadow-sm"
                        : "text-light-aqua hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                    <span className="flex-1 truncate">{navItems[id].label}</span>
                    {id === "appointments" && <CountBadge value={statusCounts.pending} />}
                    {id === "messages" && <CountBadge value={newMessagesCount} tone="teal" />}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 flex flex-col gap-3">
          <div className="flex items-center gap-3 p-2.5 rounded-md bg-white/5">
            <div className="w-9 h-9 rounded-full bg-aqua-teal text-deep-teal flex items-center justify-center font-headline text-label-lg shrink-0">
              {adminEmail.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-label-md text-white truncate">{adminEmail}</p>
              <p className="text-[11px] text-muted-teal">{adminRole === "demo" ? t.demoMode : "Admin"}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-1.5 text-label-md text-aqua-teal hover:underline"
            >
              <Globe className="w-4 h-4" aria-hidden="true" />
              {a.publicWebsite}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 text-label-md text-light-aqua hover:text-white"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              {a.signOut}
            </button>
          </div>
        </div>
      </aside>

      {/* ================= Main column ================= */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-surface/85 backdrop-blur-md border-b border-outline-variant">
          <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="lg:hidden w-9 h-9 rounded-lg bg-primary-teal text-white flex items-center justify-center font-headline text-label-lg shrink-0">
                AA
              </div>
              <div className="min-w-0">
                <p className="text-label-sm text-on-surface-variant truncate" suppressHydrationWarning>
                  {activeTab === "overview" ? todayLabel : dict.meta.doctorShort}
                </p>
                <h1
                  className="font-headline text-title-md sm:text-title-lg leading-tight truncate"
                  suppressHydrationWarning
                >
                  {activeTab === "overview" ? greeting : navItems[activeTab].label}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="hidden sm:block">{localeSwitch}</div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dict.nav.toggleTheme}
                className={roundIconBtn}
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={openPending}
                aria-label={`${a.kpi.pendingRequests}: ${statusCounts.pending}`}
                className={roundIconBtn}
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {statusCounts.pending > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] leading-[18px] font-bold text-center tabular-nums">
                    {statusCounts.pending}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 lg:pb-10 flex flex-col gap-6">
          {/* ================= OVERVIEW ================= */}
          {activeTab === "overview" && (
            <>
              <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary-teal via-[#08706F] to-deep-teal text-white p-5 sm:p-7 shadow-[var(--ambient-shadow)]">
                <div aria-hidden="true" className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/10" />
                <div aria-hidden="true" className="absolute right-16 -bottom-14 w-32 h-32 rounded-full bg-white/5" />
                <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
                  <div>
                    <p className="text-label-md text-aqua-teal uppercase tracking-wider">{t.today}</p>
                    <p className="mt-2 flex items-baseline gap-2">
                      <span className="font-headline text-[44px] leading-none tabular-nums">{todayCount}</span>
                      <span className="text-body-md text-light-aqua">{t.appointmentsToday}</span>
                    </p>
                    <p className="mt-2 text-body-sm text-light-aqua">
                      <span className="font-semibold text-white tabular-nums">{statusCounts.pending}</span>{" "}
                      {t.pendingReview}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openPending}
                    className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-white text-deep-teal text-label-lg font-label hover:bg-soft-mint btn-press"
                  >
                    {t.reviewPending}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </section>

              <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: a.kpi.patientsAssisted, value: settings.patientsAssistedLabel, icon: Users, warn: false },
                  { label: a.kpi.pendingRequests, value: String(statusCounts.pending), icon: Clock, warn: true },
                  { label: a.kpi.patientRating, value: settings.patientRatingLabel, icon: Star, warn: false },
                  { label: a.kpi.activeSpecialties, value: "8", icon: Stethoscope, warn: false },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className={`${CARD} p-4 sm:p-5 flex flex-col gap-3 min-w-0`}>
                      <div
                        className={`w-10 h-10 rounded-md flex items-center justify-center ${
                          kpi.warn
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300"
                            : "bg-soft-mint text-primary-teal dark:bg-dark-tertiary dark:text-aqua-teal"
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-headline text-headline-sm sm:text-headline-md tabular-nums leading-none">
                          {kpi.value}
                        </p>
                        <p className="mt-1.5 text-label-sm text-on-surface-variant">{kpi.label}</p>
                      </div>
                    </div>
                  );
                })}
              </section>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <section className="xl:col-span-2 flex flex-col gap-3">
                  <SectionHeader
                    title={t.upcoming}
                    action={
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter("all");
                          goTo("appointments");
                        }}
                        className="inline-flex items-center gap-1 text-label-lg text-primary-teal dark:text-aqua-teal hover:underline shrink-0"
                      >
                        {t.viewAll}
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    }
                  />
                  <div className={`${CARD} divide-y divide-outline-variant`}>
                    {upcoming.length === 0 ? (
                      <p className="p-6 text-center text-body-sm text-on-surface-variant">{t.noUpcoming}</p>
                    ) : (
                      upcoming.map((apt) => {
                        const d = dateParts(apt.appointmentDate, t);
                        return (
                          <div key={apt.id} className="p-3.5 sm:p-4 flex items-center gap-3 sm:gap-4">
                            <div className="w-14 shrink-0 rounded-md bg-surface-container-low text-center py-1.5">
                              <p className="text-[11px] font-semibold uppercase text-on-surface-variant">{d.month}</p>
                              <p className="font-headline text-title-lg leading-tight tabular-nums">{d.day}</p>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-label-lg text-on-surface truncate">{apt.patientName}</p>
                              <p className="text-body-sm text-on-surface-variant truncate">
                                <span className="tabular-nums">{formatSlotDisplay(apt.startTime)}</span> ·{" "}
                                {apt.serviceName}
                              </p>
                            </div>
                            <div className="hidden sm:block">
                              <StatusPill status={apt.status} label={a.appointmentsTable[apt.status]} />
                            </div>
                            <span
                              role="img"
                              className={`sm:hidden w-2.5 h-2.5 rounded-full shrink-0 ${STATUS_STYLES[apt.status].dot}`}
                              aria-label={a.appointmentsTable[apt.status]}
                            />
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>

                <section className="flex flex-col gap-3">
                  <SectionHeader title={t.recentActivity} />
                  <div className={`${CARD} p-4`}>
                    <ol className="relative flex flex-col gap-4 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-outline-variant">
                      {auditLogs.slice(0, 6).map((log) => (
                        <li key={log.id} className="relative pl-6 min-w-0">
                          <span
                            className="absolute left-0 top-1.5 w-[15px] h-[15px] rounded-full border-[3px] border-surface-container bg-primary-teal dark:bg-aqua-teal"
                            aria-hidden="true"
                          />
                          <p className="text-label-lg text-on-surface break-words capitalize">
                            {log.action.replace(/_/g, " ")}
                            <span className="text-on-surface-variant font-normal normal-case"> · {log.target}</span>
                          </p>
                          <p className="text-label-sm text-on-surface-variant [overflow-wrap:anywhere]">{log.actor}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </section>
              </div>
            </>
          )}

          {/* ================= APPOINTMENTS ================= */}
          {activeTab === "appointments" && (
            <section className="flex flex-col gap-4">
              <div className="flex flex-col gap-3">
                <label className="relative block">
                  <span className="sr-only">{a.appointmentsTable.searchPlaceholder}</span>
                  <Search
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={a.appointmentsTable.searchPlaceholder}
                    className={`${FIELD} pl-10 bg-surface-container`}
                  />
                </label>
                <div
                  role="tablist"
                  aria-label={a.appointmentsTable.statusCol}
                  className="-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {(["all", "pending", "confirmed", "completed", "cancelled"] as const).map((key) => {
                    const active = statusFilter === key;
                    const count = key === "all" ? appointments.length : statusCounts[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setStatusFilter(key)}
                        className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-label-lg font-label transition-colors ${
                          active
                            ? "bg-primary-teal border-primary-teal text-white"
                            : "bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        {key === "all" ? t.all : a.appointmentsTable[key]}
                        <span
                          className={`min-w-5 px-1.5 rounded-full text-[11px] leading-5 tabular-nums ${
                            active ? "bg-white/20" : "bg-surface-container-low"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredAppointments.length === 0 ? (
                <div className={`${CARD} p-10 flex flex-col items-center gap-3 text-center`}>
                  <Calendar className="w-8 h-8 text-on-surface-variant" aria-hidden="true" />
                  <p className="text-body-sm text-on-surface-variant">{a.appointmentsTable.emptyState}</p>
                </div>
              ) : (
                <>
                  <div className="xl:hidden grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                    {filteredAppointments.map((apt) => renderAppointmentCard(apt))}
                  </div>

                  <div className={`hidden xl:block ${CARD} overflow-hidden`}>
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-surface-container-low text-label-md text-on-surface-variant uppercase tracking-wide">
                        <tr>
                          <th className="px-5 py-3 font-semibold">{a.appointmentsTable.patientCol}</th>
                          <th className="px-5 py-3 font-semibold">{a.appointmentsTable.dateCol}</th>
                          <th className="px-5 py-3 font-semibold">{a.appointmentsTable.serviceCol}</th>
                          <th className="px-5 py-3 font-semibold">{a.appointmentsTable.statusCol}</th>
                          <th className="px-5 py-3 font-semibold text-right">{a.appointmentsTable.actionsCol}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant text-body-sm">
                        {filteredAppointments.map((apt) => {
                          const d = dateParts(apt.appointmentDate, t);
                          return (
                            <tr key={apt.id} className="hover:bg-surface-container-low/60">
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <Avatar name={apt.patientName} size="sm" />
                                  <div className="min-w-0">
                                    <p className="font-medium text-on-surface">{apt.patientName}</p>
                                    <p className="text-label-sm text-on-surface-variant tabular-nums">
                                      {apt.patientPhone} · <span className="font-mono">{apt.referenceCode}</span>
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 whitespace-nowrap tabular-nums">
                                <p className="text-on-surface">
                                  {d.day} {d.month} {d.year}
                                </p>
                                <p className="text-label-sm text-on-surface-variant">
                                  {formatSlotDisplay(apt.startTime)} · {apt.durationMinutes} min
                                </p>
                              </td>
                              <td className="px-5 py-3.5">
                                <p className="text-on-surface">{apt.serviceName}</p>
                                <p className="text-label-sm text-on-surface-variant">{consultationLabel(apt)}</p>
                              </td>
                              <td className="px-5 py-3.5">
                                <StatusPill status={apt.status} label={a.appointmentsTable[apt.status]} />
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center justify-end gap-2">
                                  {renderActions(apt, true)}
                                  <ContactButtons phone={apt.patientPhone} callLabel={t.call} />
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          )}

          {/* ================= PATIENTS ================= */}
          {activeTab === "patients" && (
            <section className="flex flex-col gap-4">
              <SectionHeader title={a.sections.patientsTitle} subtitle={a.sections.patientsSubtitle} />
              {uniquePatients.length === 0 ? (
                <p className={`${CARD} p-8 text-center text-body-sm text-on-surface-variant`}>{t.noPatients}</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                  {uniquePatients.map((p) => (
                    <div key={p.phone} className={`${CARD} p-4 flex items-center gap-3`}>
                      <Avatar name={p.name} />
                      <div className="min-w-0 flex-1">
                        <p className="text-label-lg text-on-surface break-words">{p.name}</p>
                        <p className="text-body-sm text-on-surface-variant tabular-nums">{p.phone}</p>
                        {p.email && (
                          <p className="text-label-sm text-on-surface-variant [overflow-wrap:anywhere]">{p.email}</p>
                        )}
                        <p className="mt-1 text-label-sm text-primary-teal dark:text-aqua-teal tabular-nums">
                          {p.count} {t.bookings}
                        </p>
                      </div>
                      <ContactButtons phone={p.phone} callLabel={t.call} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ================= SCHEDULE ================= */}
          {activeTab === "schedule" && (
            <section className="flex flex-col gap-4">
              <SectionHeader title={a.nav.schedule} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div className={`${CARD} p-5 flex items-start gap-4`}>
                  <div className={ICON_TILE}>
                    <Clock className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-label-sm text-on-surface-variant">{t.clinicHours}</p>
                    <p className="text-label-lg text-on-surface mt-0.5 break-words">{settings.clinicHours}</p>
                    <p className="mt-2 inline-flex px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300 text-label-sm">
                      {t.closedFriday}
                    </p>
                  </div>
                </div>
                <div className={`${CARD} p-5 flex items-start gap-4`}>
                  <div className={ICON_TILE}>
                    <Globe className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-label-sm text-on-surface-variant">{t.timezone}</p>
                    <p className="text-label-lg text-on-surface mt-0.5">{settings.timezone} (UTC+3)</p>
                  </div>
                </div>
              </div>
              <div className={`${CARD} p-5 flex flex-col gap-3`}>
                <p className="text-label-lg text-on-surface">{t.clinicSlots}</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {DEFAULT_CLINIC_SLOTS.map((slot) => (
                    <div
                      key={slot}
                      className="rounded-md border border-outline-variant bg-surface-container-low py-2.5 text-center text-label-lg tabular-nums"
                    >
                      {formatSlotDisplay(slot)}
                    </div>
                  ))}
                </div>
                <p className="text-label-sm text-on-surface-variant">30 / 45 min</p>
              </div>
            </section>
          )}

          {/* ================= SERVICES ================= */}
          {activeTab === "services" && (
            <section className="flex flex-col gap-4">
              <SectionHeader title={a.sections.servicesTitle} subtitle={a.sections.servicesSubtitle} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {initialData.services.map((srv) => (
                  <div key={srv.id} className={`${CARD} p-4 flex items-start gap-4`}>
                    <div className={ICON_TILE}>
                      <Stethoscope className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-label-lg text-on-surface">{locale === "so" ? srv.titleSo : srv.titleEn}</p>
                      <p className="text-body-sm text-on-surface-variant">{locale === "so" ? srv.titleEn : srv.titleSo}</p>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full text-label-sm ${
                        srv.active
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"
                          : "bg-surface-container-low text-on-surface-variant"
                      }`}
                    >
                      {srv.active ? t.published : t.hidden}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ================= TESTIMONIALS ================= */}
          {activeTab === "testimonials" && (
            <section className="flex flex-col gap-4">
              <SectionHeader title={a.sections.testimonialsTitle} subtitle={a.sections.testimonialsSubtitle} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {initialData.testimonials.map((tm) => (
                  <figure key={tm.id} className={`${CARD} p-5 flex flex-col gap-4`}>
                    <div className="flex gap-0.5 text-amber-500" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-body-md text-on-surface">
                      “{locale === "so" ? tm.quoteSo : tm.quoteEn}”
                    </blockquote>
                    <figcaption className="flex items-center justify-between gap-3 mt-auto">
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={tm.authorLabel} size="sm" />
                        <span className="text-label-lg text-on-surface truncate">{tm.authorLabel}</span>
                      </span>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-label-sm ${
                          tm.consentVerified
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300"
                        }`}
                      >
                        {tm.consentVerified ? t.consentYes : t.consentNo}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* ================= GALLERY ================= */}
          {activeTab === "gallery" && (
            <section className="flex flex-col gap-4">
              <SectionHeader title={a.sections.galleryTitle} subtitle={a.sections.gallerySubtitle} />
              <div className={`${CARD} divide-y divide-outline-variant`}>
                {t.assets.map(([label, path]) => (
                  <div key={path} className="p-4 flex items-center gap-4">
                    <div className={ICON_TILE}>
                      <ImageIcon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-label-lg text-on-surface">{label}</p>
                      <p className="font-mono text-mono-sm text-on-surface-variant [overflow-wrap:anywhere]">{path}</p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ================= MESSAGES ================= */}
          {activeTab === "messages" && (
            <section className="flex flex-col gap-4">
              <SectionHeader title={a.sections.messagesTitle} subtitle={a.sections.messagesSubtitle} />
              {messages.length === 0 ? (
                <p className={`${CARD} p-8 text-center text-body-sm text-on-surface-variant`}>{t.noMessages}</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {messages.map((msg) => {
                    const isNew = msg.status === "new";
                    return (
                      <article key={msg.id} className={`${CARD} p-4 sm:p-5 flex flex-col gap-3`}>
                        <div className="flex items-start gap-3">
                          <div className="relative">
                            <Avatar name={msg.senderName} />
                            {isNew && (
                              <span
                                className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-primary-teal dark:bg-aqua-teal border-2 border-surface-container"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-label-lg break-words ${
                                isNew ? "text-on-surface" : "text-on-surface-variant"
                              }`}
                            >
                              {msg.senderName}
                            </p>
                            <p className="text-label-sm text-on-surface-variant [overflow-wrap:anywhere]">
                              {msg.contactInfo}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 px-2.5 py-1 rounded-full text-label-sm ${
                              isNew
                                ? "bg-teal-100 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200"
                                : "bg-surface-container-low text-on-surface-variant"
                            }`}
                          >
                            {t.messageStatus[msg.status]}
                          </span>
                        </div>
                        {msg.subject && <p className="text-label-lg text-on-surface break-words">{msg.subject}</p>}
                        <p className="text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">{msg.message}</p>
                        {isNew && (
                          <button
                            type="button"
                            disabled={busyId === msg.id}
                            onClick={() => handleMarkMessageReviewed(msg.id)}
                            className="self-stretch sm:self-start inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-primary-teal text-white text-label-lg font-label hover:bg-secondary-teal disabled:opacity-50 btn-press"
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            {a.sections.markReadAction}
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ================= SETTINGS ================= */}
          {activeTab === "settings" && (
            <section className="flex flex-col gap-4">
              <SectionHeader title={a.sections.settingsTitle} subtitle={a.sections.settingsSubtitle} />
              <form onSubmit={handleSaveSettings} className={`${CARD} p-4 sm:p-6 flex flex-col gap-5`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(
                    [
                      "clinicPhone",
                      "clinicWhatsapp",
                      "clinicAddress",
                      "clinicHours",
                      "patientsAssistedLabel",
                      "experienceYearsLabel",
                      "patientRatingLabel",
                    ] as const
                  ).map((key) => (
                    <label
                      key={key}
                      className={`flex flex-col gap-1.5 ${key === "clinicAddress" ? "md:col-span-2" : ""}`}
                    >
                      <span className="text-label-lg text-on-surface">{t.fields[key]}</span>
                      <input
                        type="text"
                        value={settings[key]}
                        onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                        className={FIELD}
                      />
                    </label>
                  ))}
                </div>
                <div className="flex justify-end pt-4 border-t border-outline-variant">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-primary-teal text-white text-label-lg font-label hover:bg-secondary-teal disabled:opacity-60 btn-press"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    {a.sections.saveBtn}
                  </button>
                </div>
              </form>
            </section>
          )}
        </main>
      </div>

      {/* ================= Mobile bottom navigation ================= */}
      <nav
        aria-label="Admin sections"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container/95 backdrop-blur-md border-t border-outline-variant pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 max-w-xl mx-auto">
          {bottomTabs.map((id) => {
            const Icon = navItems[id].icon;
            const active = activeTab === id;
            const badge =
              id === "appointments" ? statusCounts.pending : id === "messages" ? newMessagesCount : 0;
            return (
              <button
                key={id}
                type="button"
                onClick={() => goTo(id)}
                aria-current={active ? "page" : undefined}
                aria-label={navItems[id].label}
                className={`relative flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] font-semibold ${
                  active ? "text-primary-teal dark:text-aqua-teal" : "text-on-surface-variant"
                }`}
              >
                {active && (
                  <span
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary-teal dark:bg-aqua-teal"
                    aria-hidden="true"
                  />
                )}
                <span className="relative">
                  <Icon className="w-[22px] h-[22px]" aria-hidden="true" />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] leading-4 font-bold text-center tabular-nums">
                      {badge}
                    </span>
                  )}
                </span>
                <span className="max-w-full px-1 truncate">{navItems[id].short}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-expanded={moreOpen}
            aria-haspopup="dialog"
            className={`relative flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] font-semibold ${
              moreTabs.includes(activeTab) ? "text-primary-teal dark:text-aqua-teal" : "text-on-surface-variant"
            }`}
          >
            {moreTabs.includes(activeTab) && (
              <span
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary-teal dark:bg-aqua-teal"
                aria-hidden="true"
              />
            )}
            <MoreHorizontal className="w-[22px] h-[22px]" aria-hidden="true" />
            <span>{t.more}</span>
          </button>
        </div>
      </nav>

      {/* ================= "More" bottom sheet ================= */}
      {moreOpen && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t.more}>
          <button
            type="button"
            aria-label={t.close}
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          />
          <div className="absolute bottom-0 inset-x-0 rounded-t-2xl bg-surface-container border-t border-outline-variant p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] flex flex-col gap-4 shadow-2xl">
            <div className="mx-auto w-10 h-1 rounded-full bg-outline-variant" aria-hidden="true" />
            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-low">
              <div className="w-10 h-10 rounded-full bg-primary-teal text-white flex items-center justify-center font-headline shrink-0">
                {adminEmail.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-label-lg text-on-surface truncate">{adminEmail}</p>
                <p className="text-label-sm text-on-surface-variant">
                  {adminRole === "demo" ? t.demoMode : a.portalSubtitle}
                </p>
              </div>
              {localeSwitch}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {moreTabs.map((id) => {
                const Icon = navItems[id].icon;
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => goTo(id)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-lg border text-center text-label-sm font-label ${
                      active
                        ? "border-primary-teal bg-soft-mint text-deep-teal dark:bg-dark-tertiary dark:text-aqua-teal"
                        : "border-outline-variant text-on-surface"
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                    <span className="leading-tight">{navItems[id].label}</span>
                  </button>
                );
              })}
              <Link
                href={`/${locale}`}
                className="flex flex-col items-center gap-2 p-3 rounded-lg border border-outline-variant text-center text-label-sm font-label text-on-surface"
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                <span className="leading-tight">{a.publicWebsite}</span>
              </Link>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-md border border-rose-300 text-rose-600 dark:border-rose-400/40 dark:text-rose-300 text-label-lg font-label btn-press"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              {a.signOut}
            </button>
          </div>
        </div>
      )}

      {/* ================= Toast ================= */}
      {toast && (
        <div
          role="status"
          className={`fixed z-[60] left-1/2 -translate-x-1/2 bottom-24 lg:bottom-6 w-max max-w-[calc(100%-2rem)] inline-flex items-center gap-2 px-4 py-3 rounded-lg shadow-xl text-label-lg ${
            toast.kind === "ok"
              ? "bg-deep-teal text-white dark:bg-soft-mint dark:text-deep-teal"
              : "bg-rose-600 text-white"
          }`}
        >
          {toast.kind === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span className="break-words">{toast.text}</span>
        </div>
      )}
    </div>
  );
}
