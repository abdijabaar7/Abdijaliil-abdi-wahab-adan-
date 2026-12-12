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
