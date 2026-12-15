"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Moon,
  Settings,
  Star,
  Stethoscope,
  Sun,
  Users,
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

export function AdminWorkspace({
  adminEmail,
  adminRole,
  initialData,
}: AdminWorkspaceProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [locale, setLocale] = useState<Locale>("en");
  const dict = getDictionary(locale);
  const a = dict.admin;

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [appointments, setAppointments] = useState(initialData.appointments);
  const [messages, setMessages] = useState(initialData.messages);
  const [settings, setSettings] = useState(initialData.settings);
  const [auditLogs, setAuditLogs] = useState(initialData.auditLogs);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AppointmentStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: a.nav.overview, icon: LayoutDashboard },
    { id: "appointments", label: a.nav.appointments, icon: Calendar },
    { id: "patients", label: a.nav.patients, icon: Users },
    { id: "schedule", label: a.nav.schedule, icon: Clock },
    { id: "services", label: a.nav.services, icon: Stethoscope },
    { id: "testimonials", label: a.nav.testimonials, icon: Star },
    { id: "gallery", label: a.nav.gallery, icon: ImageIcon },
    { id: "messages", label: a.nav.messages, icon: Mail },
    { id: "settings", label: a.nav.settings, icon: Settings },
  ];

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.patientName.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.serviceName.toLowerCase().includes(q)
      );
    });
  }, [appointments, searchQuery, statusFilter]);

  const pendingCount = useMemo(
    () => appointments.filter((x) => x.status === "pending").length,
    [appointments],
  );

  const uniquePatients = useMemo(() => {
    const map = new Map<
      string,
      { name: string; phone: string; email: string; count: number }
    >();
    for (const apt of appointments) {
      const existing = map.get(apt.patientPhone);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(apt.patientPhone, {
          name: apt.patientName,
          phone: apt.patientPhone,
          email: apt.patientEmail,
          count: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [appointments]);

  async function handleStatusChange(id: string, nextStatus: AppointmentStatus) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { appointment: AppointmentRecord };
      setAppointments((prev) =>
        prev.map((row) => (row.id === id ? data.appointment : row)),
      );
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
      if (!res.ok) return;
      const data = (await res.json()) as { message: ContactMessageRecord };
      setMessages((prev) => prev.map((m) => (m.id === id ? data.message : m)));
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSettingsSaved(false);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSettingsSaved(true);
    }
  }

  async function handleSignOut() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function statusBadge(status: AppointmentStatus) {
    if (status === "confirmed" || status === "completed") {
      return "bg-success text-on-success";
    }
    if (status === "cancelled") {
      return "bg-light-error text-light-on-error dark:bg-dark-error dark:text-dark-on-error";
    }
    return "bg-warning text-on-warning";
  }

  function statusLabel(status: AppointmentStatus) {
    return a.appointmentsTable[status];
  }

  function consultationLabel(apt: AppointmentRecord) {
    return apt.consultationType === "in_person"
      ? "In-person"
      : `Online (${apt.onlineMethod ?? "video"})`;
  }

  function renderAppointmentActions(apt: AppointmentRecord) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {apt.status === "pending" && (
          <button
            type="button"
            disabled={busyId === apt.id}
            onClick={() => handleStatusChange(apt.id, "confirmed")}
            className="px-3 py-1.5 rounded bg-primary-teal text-light-on-primary text-label-sm font-label disabled:opacity-60"
          >
            {a.appointmentsTable.confirmAction}
          </button>
        )}
        {apt.status === "confirmed" && (
          <button
            type="button"
            disabled={busyId === apt.id}
            onClick={() => handleStatusChange(apt.id, "completed")}
            className="px-3 py-1.5 rounded bg-success text-on-success text-label-sm font-label disabled:opacity-60"
          >
            {a.appointmentsTable.completeAction}
          </button>
        )}
        {apt.status !== "cancelled" && apt.status !== "completed" && (
          <button
            type="button"
            disabled={busyId === apt.id}
            onClick={() => handleStatusChange(apt.id, "cancelled")}
            className="px-3 py-1.5 rounded border border-light-outline dark:border-dark-outline text-label-sm font-label disabled:opacity-60"
          >
            {a.appointmentsTable.cancelAction}
          </button>
        )}
      </div>
    );
  }

  const sectionCard =
    "p-4 sm:p-6 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4 min-w-0";
  const kpiCard =
    "p-4 sm:p-5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant min-w-0";
  const kpiValue = "font-headline text-title-lg sm:text-headline-md tabular-nums mt-1";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Desktop 260px Sidebar */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto w-[260px] shrink-0 bg-deep-teal text-soft-mint flex-col justify-between p-5 border-r border-dark-outline-variant">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-primary-teal text-light-on-primary flex items-center justify-center font-headline text-title-md">
              AA
            </div>
            <div>
              <p className="font-headline text-title-md leading-tight">
                {dict.meta.doctorShort}
              </p>
              <p className="text-label-sm text-aqua-teal">{a.portalSubtitle}</p>
            </div>
          </div>

          <nav aria-label="Admin navigation" className="flex flex-col gap-1 text-body-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded font-medium text-left btn-press ${
                    active
                      ? "bg-primary-teal text-light-on-primary"
                      : "text-light-aqua hover:bg-dark-surface-container"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-3 pt-4 border-t border-dark-outline">
          <p className="text-label-sm text-muted-teal truncate">
            {adminEmail} ({adminRole})
          </p>
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2 text-label-md text-aqua-teal hover:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{a.publicWebsite}</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 text-label-md text-light-aqua hover:text-soft-mint text-left"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{a.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="sticky top-0 z-30">
          <header className="min-h-16 px-4 sm:px-gutter-md lg:px-gutter-lg py-2 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="lg:hidden w-8 h-8 rounded bg-primary-teal text-light-on-primary flex items-center justify-center font-headline text-label-lg shrink-0">
                AA
              </div>
              <h1 className="font-headline text-title-md sm:text-title-lg leading-tight line-clamp-2 break-words">
                {navItems.find((n) => n.id === activeTab)?.label ?? a.nav.overview}
              </h1>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <div className="inline-flex p-0.5 rounded-full bg-soft-mint dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline">
                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  className={`px-2.5 py-1 rounded-full text-label-sm font-label ${
                    locale === "en"
                      ? "bg-primary-teal text-light-on-primary"
                      : "text-light-on-surface-variant dark:text-light-aqua"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLocale("so")}
                  className={`px-2.5 py-1 rounded-full text-label-sm font-label ${
                    locale === "so"
                      ? "bg-primary-teal text-light-on-primary"
                      : "text-light-on-surface-variant dark:text-light-aqua"
                  }`}
                >
                  SO
                </button>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dict.nav.toggleTheme}
                className="w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center btn-press"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label={a.signOut}
                title={a.signOut}
                className="lg:hidden w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full sm:rounded border border-light-outline-variant dark:border-dark-outline inline-flex items-center justify-center gap-1.5 text-label-sm font-label btn-press"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{a.signOut}</span>
              </button>
            </div>
          </header>

          {/* Mobile Quick Section Bar */}
          <nav
            aria-label="Admin sections"
            className="lg:hidden px-4 sm:px-gutter-md py-2.5 bg-deep-teal text-soft-mint flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={activeTab === item.id ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded text-label-sm font-label shrink-0 ${
                    activeTab === item.id
                      ? "bg-primary-teal text-light-on-primary"
                      : "bg-dark-surface-container text-light-aqua"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <main className="p-4 sm:p-gutter-md lg:p-gutter-lg flex flex-col gap-4 sm:gap-6 min-w-0">
          {/* KPI Row */}
          {(activeTab === "overview" || activeTab === "appointments") && (
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
              <div className={kpiCard}>
                <p className="text-label-sm sm:text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.kpi.patientsAssisted}
                </p>
                <p className={`${kpiValue} text-light-primary dark:text-dark-primary`}>
                  {settings.patientsAssistedLabel}
                </p>
              </div>
              <div className={kpiCard}>
                <p className="text-label-sm sm:text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.kpi.pendingRequests}
                </p>
                <p className={`${kpiValue} text-warning`}>{pendingCount}</p>
              </div>
              <div className={kpiCard}>
                <p className="text-label-sm sm:text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.kpi.patientRating}
                </p>
                <p className={`${kpiValue} text-light-primary dark:text-dark-primary`}>
                  {settings.patientRatingLabel}
                </p>
              </div>
              <div className={kpiCard}>
                <p className="text-label-sm sm:text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.kpi.activeSpecialties}
                </p>
                <p className={`${kpiValue} text-light-primary dark:text-dark-primary`}>8</p>
              </div>
            </div>
          )}

          {/* Appointments Table */}
          {(activeTab === "overview" || activeTab === "appointments") && (
            <section className="rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden min-w-0">
              <div className="p-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
                <h2 className="font-headline text-title-md">
                  {a.appointmentsTable.title}
                </h2>
                <div className="grid grid-cols-[1fr_auto] sm:flex sm:items-center gap-2 w-full sm:w-auto">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={a.appointmentsTable.searchPlaceholder}
                    aria-label={a.appointmentsTable.searchPlaceholder}
                    className="min-w-0 w-full sm:w-56 px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm"
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as "all" | AppointmentStatus)
                    }
                    aria-label={a.appointmentsTable.statusCol}
                    className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm"
                  >
                    <option value="all">{a.appointmentsTable.allStatuses}</option>
                    <option value="pending">{a.appointmentsTable.pending}</option>
                    <option value="confirmed">{a.appointmentsTable.confirmed}</option>
                    <option value="completed">{a.appointmentsTable.completed}</option>
                    <option value="cancelled">{a.appointmentsTable.cancelled}</option>
                  </select>
                </div>
              </div>

              {/* Mobile & tablet: card list */}
              <ul className="xl:hidden divide-y md:divide-y-0 divide-light-outline-variant dark:divide-dark-outline-variant md:grid md:grid-cols-2 md:gap-4 md:p-4">
                {filteredAppointments.length === 0 ? (
                  <li className="md:col-span-2 px-4 py-8 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {a.appointmentsTable.emptyState}
                  </li>
                ) : (
                  filteredAppointments.map((apt) => (
                    <li key={apt.id} className="p-4 flex flex-col gap-2.5 md:rounded md:border md:border-light-outline-variant md:dark:border-dark-outline-variant md:bg-light-surface md:dark:bg-dark-surface">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium break-words">{apt.patientName}</p>
                          <a
                            href={`tel:${apt.patientPhone.replace(/\s+/g, "")}`}
                            className="text-label-sm text-primary-teal dark:text-aqua-teal tabular-nums"
                          >
                            {apt.patientPhone}
                          </a>
                        </div>
                        <span
                          className={`shrink-0 px-2.5 py-1 rounded-full text-label-sm font-label ${statusBadge(apt.status)}`}
                        >
                          {statusLabel(apt.status)}
                        </span>
                      </div>
                      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-body-sm">
                        <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {a.appointmentsTable.dateCol}
                        </dt>
                        <dd className="tabular-nums">
                          {apt.appointmentDate} · {formatSlotDisplay(apt.startTime)}
                        </dd>
                        <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {a.appointmentsTable.serviceCol}
                        </dt>
                        <dd className="break-words">{apt.serviceName}</dd>
                        <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {a.appointmentsTable.typeCol}
                        </dt>
                        <dd>{consultationLabel(apt)}</dd>
                        <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {a.appointmentsTable.idCol}
                        </dt>
                        <dd className="font-mono text-mono-sm tabular-nums">{apt.referenceCode}</dd>
                      </dl>
                      {apt.notes && (
                        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant break-words">
                          {apt.notes}
                        </p>
                      )}
                      {renderAppointmentActions(apt)}
                    </li>
                  ))
                )}
              </ul>

              {/* Wide screens: table */}
              <div className="hidden xl:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-soft-mint dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <tr>
                      <th className="px-4 py-3">{a.appointmentsTable.idCol}</th>
                      <th className="px-4 py-3">{a.appointmentsTable.patientCol}</th>
                      <th className="px-4 py-3">{a.appointmentsTable.serviceCol}</th>
                      <th className="px-4 py-3">{a.appointmentsTable.typeCol}</th>
                      <th className="px-4 py-3">{a.appointmentsTable.dateCol}</th>
                      <th className="px-4 py-3">{a.appointmentsTable.statusCol}</th>
                      <th className="px-4 py-3">{a.appointmentsTable.actionsCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-sm">
                    {filteredAppointments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-4 py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          {a.appointmentsTable.emptyState}
                        </td>
                      </tr>
                    ) : (
                      filteredAppointments.map((apt) => (
                        <tr key={apt.id}>
                          <td className="px-4 py-3 font-mono text-mono-sm tabular-nums whitespace-nowrap">
                            {apt.referenceCode}
                          </td>
                          <td className="px-4 py-3 font-medium">
                            <div>{apt.patientName}</div>
                            <div className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {apt.patientPhone}
                            </div>
                          </td>
                          <td className="px-4 py-3">{apt.serviceName}</td>
                          <td className="px-4 py-3">{consultationLabel(apt)}</td>
                          <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                            {apt.appointmentDate} · {formatSlotDisplay(apt.startTime)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`whitespace-nowrap px-2.5 py-1 rounded-full text-label-sm font-label ${statusBadge(apt.status)}`}
                            >
                              {statusLabel(apt.status)}
                            </span>
                          </td>
                          <td className="px-4 py-3">{renderAppointmentActions(apt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Patients Tab */}
          {activeTab === "patients" && (
            <section className={sectionCard}>
              <div>
                <h2 className="font-headline text-title-lg">{a.sections.patientsTitle}</h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.sections.patientsSubtitle}
                </p>
              </div>
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {uniquePatients.map((p) => (
                  <div key={p.phone} className="py-3 flex flex-wrap justify-between gap-x-3 gap-y-1">
                    <div className="min-w-0">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant break-words [overflow-wrap:anywhere]">
                        {p.phone} {p.email ? `· ${p.email}` : ""}
                      </p>
                    </div>
                    <span className="text-label-md font-label tabular-nums">
                      {p.count} booking(s)
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Schedule / Services / Testimonials / Gallery */}
          {activeTab === "schedule" && (
            <section className={sectionCard}>
              <h2 className="font-headline text-title-lg">{a.nav.schedule}</h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Timezone: {settings.timezone} · Hours: {settings.clinicHours}
              </p>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Clinic slots (30 / 45 min): {DEFAULT_CLINIC_SLOTS.map(formatSlotDisplay).join(", ")} · Closed Fridays.
              </p>
            </section>
          )}

          {activeTab === "services" && (
            <section className={sectionCard}>
              <div>
                <h2 className="font-headline text-title-lg">{a.sections.servicesTitle}</h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.sections.servicesSubtitle}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {initialData.services.map((srv) => (
                  <div
                    key={srv.id}
                    className="p-4 rounded border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <p className="font-headline text-title-md">{srv.titleEn}</p>
                    <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      SO: {srv.titleSo}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "testimonials" && (
            <section className={sectionCard}>
              <div>
                <h2 className="font-headline text-title-lg">{a.sections.testimonialsTitle}</h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.sections.testimonialsSubtitle}
                </p>
              </div>
              {initialData.testimonials.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2"
                >
                  <p className="text-body-md">{t.quoteEn}</p>
                  <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {t.authorLabel} · Consent Verified: {t.consentVerified ? "Yes" : "No (Placeholder)"}
                  </p>
                </div>
              ))}
            </section>
          )}

          {activeTab === "gallery" && (
            <section className={sectionCard}>
              <div>
                <h2 className="font-headline text-title-lg">{a.sections.galleryTitle}</h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.sections.gallerySubtitle}
                </p>
              </div>
              <ul className="flex flex-col gap-2 text-body-sm break-words [overflow-wrap:anywhere]">
                <li>• Doctor Portrait: /images/dr-abdijalil-portrait.png (Official Portrait Loaded)</li>
                <li>• Surgical Training Gallery: /images/training-hip-knee-1.jpg..3.jpg (3 Workshop Photos Loaded)</li>
                <li>• 3D Skeleton GLB Model: /models/human-skeleton-v1.glb (Active GLB Model Loaded · 2.71 MB)</li>
              </ul>
            </section>
          )}

          {/* Messages Tab */}
          {activeTab === "messages" && (
            <section className={sectionCard}>
              <div>
                <h2 className="font-headline text-title-lg">{a.sections.messagesTitle}</h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.sections.messagesSubtitle}
                </p>
              </div>
              <div className="flex flex-col gap-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-4 rounded border border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4"
                  >
                    <div className="flex flex-col gap-1 min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                      <p className="font-headline text-title-md">{msg.senderName}</p>
                      <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {msg.contactInfo} {msg.subject ? `· ${msg.subject}` : ""}
                      </p>
                      <p className="text-body-sm mt-1">{msg.message}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2.5 py-1 rounded-full bg-soft-mint dark:bg-dark-tertiary text-label-sm font-label">
                        {msg.status}
                      </span>
                      {msg.status === "new" && (
                        <button
                          type="button"
                          disabled={busyId === msg.id}
                          onClick={() => handleMarkMessageReviewed(msg.id)}
                          className="px-3 py-1.5 rounded bg-primary-teal text-light-on-primary text-label-sm font-label disabled:opacity-60"
                        >
                          {a.sections.markReadAction}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <section className={sectionCard}>
              <div>
                <h2 className="font-headline text-title-lg">{a.sections.settingsTitle}</h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.sections.settingsSubtitle}
                </p>
              </div>
              <form onSubmit={handleSaveSettings} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md font-label">Clinic Phone</span>
                  <input
                    type="text"
                    value={settings.clinicPhone}
                    onChange={(e) => setSettings({ ...settings, clinicPhone: e.target.value })}
                    className="w-full min-w-0 px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md font-label">Clinic WhatsApp</span>
                  <input
                    type="text"
                    value={settings.clinicWhatsapp}
                    onChange={(e) => setSettings({ ...settings, clinicWhatsapp: e.target.value })}
                    className="w-full min-w-0 px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md font-label">Clinic Address</span>
                  <input
                    type="text"
                    value={settings.clinicAddress}
                    onChange={(e) => setSettings({ ...settings, clinicAddress: e.target.value })}
                    className="w-full min-w-0 px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md font-label">Clinic Hours</span>
                  <input
                    type="text"
                    value={settings.clinicHours}
                    onChange={(e) => setSettings({ ...settings, clinicHours: e.target.value })}
                    className="w-full min-w-0 px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm"
                  />
                </label>
                <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-5 py-2.5 rounded bg-primary-teal text-light-on-primary text-label-md font-label"
                  >
                    {a.sections.saveBtn}
                  </button>
                  {settingsSaved && (
                    <span className="text-body-sm text-success font-medium">
                      {a.sections.savedNotice}
                    </span>
                  )}
                </div>
              </form>
            </section>
          )}

          {/* Recent Audit Trail */}
          {activeTab === "overview" && (
            <section className={sectionCard}>
              <h2 className="font-headline text-title-md">{a.sections.auditTitle}</h2>
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-sm">
                {auditLogs.slice(0, 6).map((log) => (
                  <div key={log.id} className="py-2 flex flex-wrap justify-between gap-x-2 gap-y-0.5 break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">
                      <strong className="font-mono text-mono-sm">{log.action}</strong> · {log.target}
                    </span>
                    <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {log.actor}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
