// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// The Sun's path over a place on a given day: every `step` minutes from 00:00 UTC of that day for 24 h, the Sun's
// direction when it is above the horizon, as dome vectors (x east, y up, z south, the frame of a sky dome).
import { getPosition } from 'suncalc';
import { lngLatOf, type LngLatLike } from './place.js';

/** One sample of the Sun's path. */
export interface SunPoint {
  /** The instant. */
  t: Date;
  /** Altitude above the horizon in degrees (refraction-corrected), always above 0. */
  alt: number;
  /** Unit vector toward the Sun: x east, y up, z south. */
  v: [number, number, number];
}

/** The Sun's path at a place (`[lng, lat]` or `{ lng, lat }`) while it is up, sampled every `step` minutes (default 10)
 *  from 00:00 UTC of `day` for 24 h. Throws a RangeError when `step` is not positive. */
export function sunPath(day: Date, where: LngLatLike, step = 10): SunPoint[] {
  const [lng, lat] = lngLatOf(where);
  if (!(step > 0)) throw new RangeError(`astronomy: sunPath: step must be a positive number of minutes, got ${step}`);
  const start = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate());
  const out: SunPoint[] = [];
  for (let m = 0; m < 24 * 60; m += step) {
    const t = new Date(start + m * 60000);
    const p = getPosition(t, lat, lng);
    if (p.altitude <= 0) continue;
    const alt = (p.altitude * Math.PI) / 180, az = (p.azimuth * Math.PI) / 180;
    const c = Math.cos(alt);
    out.push({ t, alt: p.altitude, v: [Math.sin(az) * c, Math.sin(alt), -Math.cos(az) * c] });
  }
  return out;
}

/** The June and December solstice days of a date's year (nominal 21 June / 21 December, within a day this century). */
export const solsticeDays = (d: Date): [Date, Date] => [new Date(Date.UTC(d.getUTCFullYear(), 5, 21)), new Date(Date.UTC(d.getUTCFullYear(), 11, 21))];
