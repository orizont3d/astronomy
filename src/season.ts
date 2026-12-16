// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// The date through the year, with the seasons' turning points. The solstices and equinoxes move by a day from year
// to year: the dates here are the usual ones, approximate, not for any computation of light.
import { lngLatOf, type LngLatLike } from './place.js';

const DAY = 86400000;
const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
/** The days in a Gregorian year: 366 in a leap year, else 365. */
export const daysIn = (year: number): number => (isLeap(year) ? 366 : 365);

/** 1-based day of the year of 'YYYY-MM-DD'. */
export function dayOfYear(date: string): number {
  const y = +date.slice(0, 4);
  return Math.round((Date.UTC(y, +date.slice(5, 7) - 1, +date.slice(8, 10)) - Date.UTC(y, 0, 1)) / DAY) + 1;
}

/** 'YYYY-MM-DD' of day `n` (1-based, clamped to the year) of `year`. */
export function dateOfDay(year: number, n: number): string {
  const d = new Date(Date.UTC(year, 0, 1) + (Math.min(daysIn(year), Math.max(1, Math.round(n))) - 1) * DAY);
  return d.toISOString().slice(0, 10);
}

/** A local time moved to another day of the same year, the hour kept ('YYYY-MM-DDTHH:MM'). */
export function withDay(t: string, n: number): string {
  return `${dateOfDay(+t.slice(0, 4), n)}${t.slice(10, 16)}`;
}

/** An astronomical season. */
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

/** The northern seasons' turning points (day of the year; approximate): March equinox, June solstice, September equinox, December solstice. */
export function seasonTicks(year: number): { id: Season; day: number }[] {
  return [
    { id: 'spring', day: dayOfYear(`${year}-03-20`) },
    { id: 'summer', day: dayOfYear(`${year}-06-21`) },
    { id: 'autumn', day: dayOfYear(`${year}-09-22`) },
    { id: 'winter', day: dayOfYear(`${year}-12-21`) },
  ];
}

/** The astronomical season of a date at a place (`[lng, lat]` or `{ lng, lat }`; swapped south of the equator), from
 *  the approximate turning points. */
export function seasonOf(date: string, where: LngLatLike): Season {
  const [, lat] = lngLatOf(where);
  const n = dayOfYear(date), t = seasonTicks(+date.slice(0, 4));
  const north: Season = n < t[0].day ? 'winter' : n < t[1].day ? 'spring' : n < t[2].day ? 'summer' : n < t[3].day ? 'autumn' : 'winter';
  if (lat >= 0) return north;
  return ({ spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' } as const)[north];
}
