"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock } from "lucide-react";
import {
  formatSlotDisplay,
  getClinicToday,
  getNextOpenClinicDate,
} from "@/features/appointments/slots";
import type { Dictionary } from "@/messages";

interface SlotItem {
  time: string;
  available: boolean;
}

interface ConfirmationState {
  referenceCode: string;
  status: string;
  consultationType: "in_person" | "online";
  onlineMethod: "video" | "voice" | "whatsapp" | null;
  serviceName: string;
  durationMinutes: 30 | 45;
  appointmentDate: string;
  startTime: string;
}

export function BookingForm({
  dict,
  initialServiceId,
}: {
  dict: Dictionary;
  initialServiceId?: string;
}) {
  const b = dict.bookingPage;
  const defaultService =
    b.services.find((s) => s.id === initialServiceId)?.id ?? b.services[0].id;

  const [consultationType, setConsultationType] = useState<"in_person" | "online">(
    "in_person",
  );
  const [onlineMethod, setOnlineMethod] = useState<"video" | "voice" | "whatsapp">(
    "video",
  );
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [serviceId, setServiceId] = useState(defaultService);
  const [durationMinutes, setDurationMinutes] = useState<30 | 45>(30);
  const [minDate] = useState(() => getClinicToday());
  const [appointmentDate, setAppointmentDate] = useState(() => getNextOpenClinicDate());
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [notes, setNotes] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmation, setConfirmation] = useState<ConfirmationState | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadSlots() {
      if (!appointmentDate) return;
      setSlotsLoading(true);
      try {
        const res = await fetch(
          `/api/appointments/slots?date=${encodeURIComponent(appointmentDate)}&duration=${durationMinutes}`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const data = (await res.json()) as { slots: SlotItem[] };
        setSlots(data.slots);
        setStartTime((prev) => {
          const stillAvailable = data.slots.find((s) => s.time === prev && s.available);
          if (stillAvailable) return prev;
          const firstOpen = data.slots.find((s) => s.available);
          return firstOpen ? firstOpen.time : "";
        });
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          // Ignore aborted fetches
        }
      } finally {
        if (!controller.signal.aborted) {
          setSlotsLoading(false);
        }
      }
    }
    void loadSlots();
    return () => {
      controller.abort();
    };
  }, [appointmentDate, durationMinutes]);

  const selectedServiceName =
    b.services.find((s) => s.id === serviceId)?.name ?? b.services[0].name;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    if (patientName.trim().length < 2) {
      setErrorMessage(b.validation.nameRequired);
      return;
    }
    if (patientPhone.trim().length < 7 || patientPhone.trim().length > 20) {
      setErrorMessage(b.validation.phoneInvalid);
      return;
    }
    if (patientEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail.trim())) {
      setErrorMessage(b.validation.emailInvalid);
      return;
    }
    if (!appointmentDate) {
      setErrorMessage(b.validation.dateRequired);
      return;
    }
    if (!startTime) {
      setErrorMessage(b.validation.slotRequired);
      return;
    }
    if (!consentAccepted) {
      setErrorMessage(b.validation.consentRequired);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consultationType,
          onlineMethod: consultationType === "online" ? onlineMethod : undefined,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim(),
          patientEmail: patientEmail.trim(),
          serviceId,
          durationMinutes,
          appointmentDate,
          startTime,
          notes: notes.trim(),
          consentAccepted: true,
        }),
      });

      if (res.status === 409) {
        setErrorMessage(b.validation.conflictError);
        // Refresh slots
        const refresh = await fetch(
          `/api/appointments/slots?date=${encodeURIComponent(appointmentDate)}&duration=${durationMinutes}`,
        );
        if (refresh.ok) {
          const data = (await refresh.json()) as { slots: SlotItem[] };
          setSlots(data.slots);
          const firstOpen = data.slots.find((s) => s.available);
          setStartTime(firstOpen ? firstOpen.time : "");
        }
        return;
      }

      if (!res.ok) {
        setErrorMessage(b.validation.genericError);
        return;
      }

      const payload = (await res.json()) as { appointment: ConfirmationState };
      setConfirmation(payload.appointment);
    } catch {
      setErrorMessage(b.validation.genericError);
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setConfirmation(null);
    setPatientName("");
    setPatientPhone("");
    setPatientEmail("");
    setNotes("");
    setConsentAccepted(false);
    setErrorMessage("");
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Main Form */}
      {confirmation ? (
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-primary-teal flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-success shrink-0" aria-hidden="true" />
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-warning text-on-warning text-label-sm font-label">
                {b.statusPending}
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mt-1">
                {b.confirmationTitle}
              </h2>
            </div>
          </div>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {b.confirmationBody}
          </p>
          <div className="p-4 rounded-md bg-soft-mint dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline flex flex-wrap items-center justify-between gap-4">
            <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {b.summaryFields.reference}
            </span>
            <span className="font-mono text-title-lg text-primary-teal dark:text-aqua-teal tabular-nums">
              {confirmation.referenceCode}
            </span>
          </div>
          <button
            type="button"
            onClick={resetForm}
            className="self-start px-6 py-3 rounded bg-primary-teal text-light-on-primary text-label-lg font-label btn-press"
          >
            {b.bookAnotherBtn}
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-8 p-6 sm:p-8 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-6"
        >
          {/* Consultation Type Switch */}
          <div className="flex flex-col gap-2">
            <span className="text-label-md font-label text-light-on-surface dark:text-dark-on-surface">
              {b.consultationTypeLabel}
            </span>
            <div
              role="tablist"
              aria-label={b.consultationTypeLabel}
              className="grid grid-cols-2 sm:inline-flex p-1 rounded-md bg-soft-mint dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-1 sm:self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={consultationType === "in_person"}
                onClick={() => setConsultationType("in_person")}
                className={`px-4 py-2 rounded text-label-md lg:text-label-lg font-label transition-colors ${
                  consultationType === "in_person"
                    ? "bg-primary-teal text-light-on-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                }`}
              >
                {b.inPersonBtn}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={consultationType === "online"}
                onClick={() => setConsultationType("online")}
                className={`px-4 py-2 rounded text-label-md lg:text-label-lg font-label transition-colors ${
                  consultationType === "online"
                    ? "bg-primary-teal text-light-on-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                }`}
              >
                {b.onlineBtn}
              </button>
            </div>
          </div>

          {consultationType === "online" && (
            <div className="flex flex-col gap-2">
              <span className="text-label-md font-label text-light-on-surface dark:text-dark-on-surface">
                {b.onlineMethodLabel}
              </span>
              <div className="flex flex-wrap gap-2">
                {(["video", "voice", "whatsapp"] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setOnlineMethod(method)}
                    aria-pressed={onlineMethod === method}
                    className={`px-4 py-2 rounded border text-label-md font-label transition-colors ${
                      onlineMethod === method
                        ? "border-primary-teal bg-soft-mint text-deep-teal dark:bg-primary-teal dark:text-light-on-primary"
                        : "border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface"
                    }`}
                  >
                    {b.onlineMethods[method]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Patient & Service Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-label-md font-label">{b.fullNameLabel}</span>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder={b.fullNamePlaceholder}
                className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-md font-label">{b.phoneLabel}</span>
              <input
                type="tel"
                required
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder={b.phonePlaceholder}
                className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-md font-label">{b.emailLabel}</span>
              <input
                type="email"
                value={patientEmail}
                onChange={(e) => setPatientEmail(e.target.value)}
                placeholder={b.emailPlaceholder}
                className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-md font-label">{b.serviceLabel}</span>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
              >
                {b.services.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-md font-label">{b.dateLabel}</span>
              <input
                type="date"
                required
                min={minDate}
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md tabular-nums"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-label-md font-label">{b.durationLabel}</span>
              <div className="grid grid-cols-2 gap-2">
                {([30, 45] as const).map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setDurationMinutes(dur)}
                    aria-pressed={durationMinutes === dur}
                    className={`py-2.5 px-3 rounded border text-label-md font-label tabular-nums transition-colors ${
                      durationMinutes === dur
                        ? "border-primary-teal bg-soft-mint text-deep-teal dark:bg-primary-teal dark:text-light-on-primary"
                        : "border-light-outline dark:border-dark-outline"
                    }`}
                  >
                    {dur === 30 ? b.duration30 : b.duration45}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Available Time Slots */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-label-md font-label">{b.slotsLabel}</span>
              {slotsLoading && (
                <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {dict.common.loading}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {slots.map((slot) => {
                const isSelected = startTime === slot.time;
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={!slot.available}
                    onClick={() => setStartTime(slot.time)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded border text-label-md font-label tabular-nums transition-colors ${
                      !slot.available
                        ? "border-light-outline-variant dark:border-dark-outline-variant opacity-45 cursor-not-allowed line-through"
                        : isSelected
                          ? "border-primary-teal bg-soft-mint text-deep-teal dark:bg-primary-teal dark:text-light-on-primary"
                          : "border-light-outline dark:border-dark-outline hover:border-primary-teal"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{formatSlotDisplay(slot.time)}</span>
                    {!slot.available && (
                      <span className="text-label-sm">({b.slotTakenBadge})</span>
                    )}
                  </button>
                );
              })}
              {!slotsLoading && slots.every((s) => !s.available) && (
                <p className="text-body-sm text-warning">{b.noSlotsMessage}</p>
              )}
            </div>
          </div>

          {/* Notes */}
          <label className="flex flex-col gap-1.5">
            <span className="text-label-md font-label">{b.notesLabel}</span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={b.notesPlaceholder}
              className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
            />
          </label>

          {/* Consent Checkbox */}
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-1 rounded border-light-outline text-primary-teal focus:ring-primary-teal"
            />
            <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {b.consentLabel}
            </span>
          </label>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded bg-light-error/10 dark:bg-dark-error/15 border border-light-error dark:border-dark-error text-light-error dark:text-dark-error text-body-sm font-medium"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto self-start px-7 py-3.5 rounded bg-primary-teal text-light-on-primary text-label-lg font-label hover:bg-secondary-teal disabled:opacity-60 transition-colors btn-press"
          >
            {submitting ? b.submittingBtn : b.submitBtn}
          </button>
        </form>
      )}

      {/* Live Booking Summary Sidebar */}
      <aside className="lg:col-span-4 p-6 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {b.summaryTitle}
          </h2>
          <span className="px-2.5 py-1 rounded-full bg-warning text-on-warning text-label-sm font-label">
            {b.statusPending}
          </span>
        </div>

        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-sm">
          <div className="py-2.5 flex justify-between gap-3">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {b.summaryFields.type}
            </span>
            <span className="font-medium text-right">
              {consultationType === "in_person" ? b.inPersonBtn : b.onlineBtn}
            </span>
          </div>
          {consultationType === "online" && (
            <div className="py-2.5 flex justify-between gap-3">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {b.summaryFields.method}
              </span>
              <span className="font-medium text-right">
                {b.onlineMethods[onlineMethod]}
              </span>
            </div>
          )}
          <div className="py-2.5 flex justify-between gap-3">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {b.summaryFields.service}
            </span>
            <span className="font-medium text-right">{selectedServiceName}</span>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {b.summaryFields.duration}
            </span>
            <span className="font-medium tabular-nums">
              {durationMinutes === 30 ? b.duration30 : b.duration45}
            </span>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {b.summaryFields.date}
            </span>
            <span className="font-medium tabular-nums">{appointmentDate}</span>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {b.summaryFields.time}
            </span>
            <span className="font-medium tabular-nums">
              {startTime ? formatSlotDisplay(startTime) : "—"}
            </span>
          </div>
        </div>

        <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          {dict.common.medicalDisclaimer}
        </p>
      </aside>
    </div>
  );
}
