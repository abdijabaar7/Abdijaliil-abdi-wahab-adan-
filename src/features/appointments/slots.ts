export const DEFAULT_CLINIC_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:30",
  "14:00",
  "15:00",
  "15:45",
] as const;

export const CLINIC_TIMEZONE_OFFSET = "+03:00";

export function buildSlotRangeIso(
  appointmentDate: string,
  startTime: string,
  durationMinutes: 30 | 45,
): { startsAtIso: string; endsAtIso: string } {
  const startsAt = new Date(`${appointmentDate}T${startTime}:00${CLINIC_TIMEZONE_OFFSET}`);
  if (Number.isNaN(startsAt.getTime())) {
    throw new Error("Invalid appointment date or time");
  }
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);
  return {
    startsAtIso: startsAt.toISOString(),
    endsAtIso: endsAt.toISOString(),
  };
}

export function intervalsOverlap(
  aStartIso: string,
  aEndIso: string,
  bStartIso: string,
  bEndIso: string,
): boolean {
  const aStart = new Date(aStartIso).getTime();
  const aEnd = new Date(aEndIso).getTime();
  const bStart = new Date(bStartIso).getTime();
  const bEnd = new Date(bEndIso).getTime();
  return aStart < bEnd && aEnd > bStart;
}

export function formatSlotDisplay(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${mStr} ${suffix}`;
}

/** Mogadishu has no daylight saving: clinic time is always UTC+3. */
const CLINIC_OFFSET_MS = 3 * 60 * 60 * 1000;

/** Weekdays (0 = Sunday … 6 = Saturday) when the clinic is closed. Clinic runs Saturday – Thursday. */
export const CLINIC_CLOSED_WEEKDAYS: readonly number[] = [5];

/** Today's date (YYYY-MM-DD) in the clinic's timezone. */
export function getClinicToday(now: Date = new Date()): string {
  return new Date(now.getTime() + CLINIC_OFFSET_MS).toISOString().slice(0, 10);
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isClinicClosedDay(dateStr: string): boolean {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return true;
  return CLINIC_CLOSED_WEEKDAYS.includes(d.getUTCDay());
}

/** First open clinic day starting tomorrow (clinic time). */
export function getNextOpenClinicDate(now: Date = new Date()): string {
  let candidate = addDays(getClinicToday(now), 1);
  while (isClinicClosedDay(candidate)) {
    candidate = addDays(candidate, 1);
  }
  return candidate;
}

export function isSlotInPast(
  appointmentDate: string,
  startTime: string,
  now: Date = new Date(),
): boolean {
  const { startsAtIso } = buildSlotRangeIso(appointmentDate, startTime, 30);
  return new Date(startsAtIso).getTime() <= now.getTime();
}

export type BookingWindowError = "INVALID_SLOT" | "CLOSED_DAY" | "PAST_SLOT";

/** Server-side guard: only real clinic slots, on open days, in the future. */
export function getBookingWindowError(
  appointmentDate: string,
  startTime: string,
  now: Date = new Date(),
): BookingWindowError | null {
  if (!(DEFAULT_CLINIC_SLOTS as readonly string[]).includes(startTime)) {
    return "INVALID_SLOT";
  }
  if (isClinicClosedDay(appointmentDate)) return "CLOSED_DAY";
  if (isSlotInPast(appointmentDate, startTime, now)) return "PAST_SLOT";
  return null;
}
