// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// The Moon: low-precision position, illuminated share and the eight named phases.
import { equatorial, separation } from './planets.js';

const RAD = Math.PI / 180;
/** Days since J2000.0. */
const daysJ2000 = (date: Date) => date.getTime() / 86400000 - 10957.5;

/** The synodic month, new Moon to new Moon (days). */
export const SYNODIC_DAYS = 29.530589;

/** The eight named phases, by the `index` of `moonPhase`. */
export const PHASE_NAMES = ['new Moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full Moon', 'waning gibbous', 'last quarter', 'waning crescent'] as const;

/** The Moon's geocentric right ascension (hours) and declination (degrees), low precision (about a degree): the same
 *  truncated series suncalc uses (after Meeus, Astronomical Algorithms). */
export function moonEquatorial(date: Date): { ra: number; dec: number } {
  const d = daysJ2000(date);
  const L = RAD * (218.316 + 13.176396 * d);
  const M = RAD * (134.963 + 13.064993 * d);
  const F = RAD * (93.272 + 13.22935 * d);
  const lon = L + RAD * 6.289 * Math.sin(M);
  const lat = RAD * 5.128 * Math.sin(F);
  const e = RAD * 23.4397;
  const ra = Math.atan2(Math.sin(lon) * Math.cos(e) - Math.tan(lat) * Math.sin(e), Math.cos(lon));
  const dec = Math.asin(Math.sin(lat) * Math.cos(e) + Math.cos(lat) * Math.sin(e) * Math.sin(lon));
  return { ra: (((ra / RAD) / 15) % 24 + 24) % 24, dec: dec / RAD };
}

/** Share of the Moon's disk that is lit (0 new .. 1 full), from its angle to the Sun. */
export function moonLit(date: Date): number {
  const elongation = separation(moonEquatorial(date), equatorial('sun', date)) * RAD;
  return (1 - Math.cos(elongation)) / 2;
}

/** The Moon's phase: the lit share, whether it is waxing, its age since the new Moon (days) and which of the eight
 *  named phases that is (0 new .. 4 full .. 7 waning crescent; index into PHASE_NAMES). */
export function moonPhase(date: Date): { lit: number; waxing: boolean; age: number; index: number; name: (typeof PHASE_NAMES)[number] } {
  const lit = moonLit(date);
  const waxing = moonLit(new Date(date.getTime() + 3600_000)) >= lit;
  const angle = Math.acos(1 - 2 * lit) / RAD; // 0 .. 180
  const age = ((waxing ? angle : 360 - angle) / 360) * SYNODIC_DAYS;
  const index = Math.round((age / SYNODIC_DAYS) * 8) % 8;
  return { lit, waxing, age, index, name: PHASE_NAMES[index] };
}
