// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// Time of a place: a local wall-clock time (ISO without zone) becomes a real instant, and back. The zone offsets
// come from the IANA data built into the runtime (Intl), so no service and no machine time zone is involved.

/** Offset of a time zone at an instant, in ms (zone time minus UTC), from Intl. */
function zoneOffset(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(instant));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')) - instant;
}

/** Local time of the place (ISO, no zone, 'YYYY-MM-DDTHH:MM') to an instant. Two passes so a time next to a DST change lands right. */
export function placeTime(iso: string, timeZone: string): Date {
  const asUtc = new Date(`${iso}Z`).getTime();
  let t = asUtc - zoneOffset(asUtc, timeZone);
  t = asUtc - zoneOffset(t, timeZone);
  return new Date(t);
}

/** Wall-clock parts of an instant in the place's zone. */
export function wallClock(date: Date, timeZone: string): { date: string; hours: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, hours: Number(get('hour')) % 24, minutes: Number(get('minute')) };
}

/** Seconds since the place's midnight at an instant. */
export function placeSeconds(date: Date, timeZone: string): number {
  const { hours, minutes } = wallClock(date, timeZone);
  return hours * 3600 + minutes * 60 + date.getUTCSeconds();
}

/** "18:42" from a local ISO time, or from an instant in the place's zone. */
export function clockLabel(time: string | Date, timeZone: string): string {
  const { hours, minutes } = typeof time === 'string' ? { hours: Number(time.slice(11, 13)), minutes: Number(time.slice(14, 16)) } : wallClock(time, timeZone);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** An instant as the place's local 'YYYY-MM-DDTHH:MM'. */
export function localIso(date: Date, timeZone: string): string {
  const w = wallClock(date, timeZone);
  return `${w.date}T${String(w.hours).padStart(2, '0')}:${String(w.minutes).padStart(2, '0')}`;
}

/** A UTC ISO time in the place's local time; undefined when missing or unreadable. */
export function utcToLocalIso(utc: string | null | undefined, timeZone: string): string | undefined {
  if (!utc) return undefined;
  const d = new Date(utc);
  return Number.isNaN(d.getTime()) ? undefined : localIso(d, timeZone);
}

/** Hours east of UTC of a zone on a local date (DST included). */
export function zoneHours(date: string, timeZone: string): number {
  return (Date.parse(`${date}T12:00Z`) - placeTime(`${date}T12:00`, timeZone).getTime()) / 3600000;
}
