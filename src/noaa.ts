// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// The NOAA Solar Calculator's spreadsheet formulas (NOAA Global Monitoring Laboratory, "Solar Calculation Details"):
// solar noon and the almanac's sunrise and sunset (the Sun's center 0.833 degrees under a flat horizon).
// The formulas are public (NOAA is a US government agency); this is a TypeScript rewrite of them.
import { lngLatOf, type LngLatLike } from './place.js';

const rad = (d: number) => (d * Math.PI) / 180, deg = (r: number) => (r * 180) / Math.PI;

function julianDay(y: number, m: number, d: number) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

/** The declination (degrees) and the equation of time (minutes) at a local fraction of the day (`tz` hours east of UTC). */
export function sunAt(y: number, m: number, d: number, frac: number, tz: number): { dec: number; eot: number } {
  const T = (julianDay(y, m, d) + frac - tz / 24 - 2451545) / 36525;
  const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C = Math.sin(rad(M)) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(rad(2 * M)) * (0.019993 - 0.000101 * T) + Math.sin(rad(3 * M)) * 0.000289;
  const app = L0 + C - 0.00569 - 0.00478 * Math.sin(rad(125.04 - 1934.136 * T));
  const e0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = e0 + 0.00256 * Math.cos(rad(125.04 - 1934.136 * T));
  const dec = deg(Math.asin(Math.sin(rad(eps)) * Math.sin(rad(app))));
  const yv = Math.tan(rad(eps / 2)) ** 2;
  const eot = 4 * deg(yv * Math.sin(2 * rad(L0)) - 2 * e * Math.sin(rad(M)) + 4 * e * yv * Math.sin(rad(M)) * Math.cos(2 * rad(L0)) - 0.5 * yv * yv * Math.sin(4 * rad(L0)) - 1.25 * e * e * Math.sin(2 * rad(M)));
  return { dec, eot };
}

function solarNoon(y: number, m: number, d: number, lng: number, tz: number) {
  let { eot } = sunAt(y, m, d, 0.5, tz);
  let noon = 720 - 4 * lng - eot + tz * 60;
  const s = sunAt(y, m, d, noon / 1440, tz);
  eot = s.eot;
  noon = 720 - 4 * lng - eot + tz * 60;
  return { noon, dec: s.dec };
}

/** Solar noon, sunrise and sunset at a place (`[lng, lat]` or `{ lng, lat }`) in local minutes since midnight (`tz`
 *  hours east of UTC), for `date` ('YYYY-MM-DD'). Sunrise and sunset are NaN when the Sun does not cross the horizon
 *  that day (polar day or night). */
export function almanac(date: string, where: LngLatLike, tz: number): { noon: number; sunrise: number; sunset: number } {
  const [lng, lat] = lngLatOf(where);
  const [y, m, d] = date.split('-').map(Number);
  const { noon, dec } = solarNoon(y, m, d, lng, tz);
  const ha = deg(Math.acos(Math.cos(rad(90.833)) / (Math.cos(rad(lat)) * Math.cos(rad(dec))) - Math.tan(rad(lat)) * Math.tan(rad(dec))));
  return { noon, sunrise: noon - 4 * ha, sunset: noon + 4 * ha };
}

/** Local minutes as "HH:MM" (rounded to the minute). */
export const hhmm = (mins: number): string => { const t = Math.round(mins); return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };

/** The Sun's elevation over a flat horizon at the day's solar noon at a place (degrees; refraction left out):
 *  90 - |lat - dec|. Negative in a polar night. */
export function noonElevation(date: string, where: LngLatLike, tz: number): number {
  const [lng, lat] = lngLatOf(where);
  const [y, m, d] = date.split('-').map(Number);
  const { dec } = solarNoon(y, m, d, lng, tz);
  return 90 - Math.abs(lat - dec);
}
