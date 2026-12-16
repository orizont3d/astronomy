// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// The Sun on one date at a place: sunrise, sunset, solar noon, the day's length, the noon elevation and a noon shadow,
// every one derived with the NOAA Solar Calculator formulas (noaa.ts), never typed.
import { almanac, noonElevation, sunAt } from './noaa.js';
import { lngLatOf, type LngLatLike } from './place.js';
import { zoneHours } from './time.js';


/** The default height whose noon shadow is measured (meters, a four-story block). */
export const DEFAULT_SHADOW_HEIGHT_M = 10;

/** The Sun on one date at a place, from the NOAA formulas. Times are minutes since local midnight: the zone's for
 *  `sunDay`, local mean solar time for `sunDaySolar`. */
export interface SunDay {
  /** The local date, 'YYYY-MM-DD'. */
  date: string;
  /** Minutes since local midnight. */
  sunrise: number;
  /** Sunset, minutes since local midnight. */
  sunset: number;
  /** Solar noon, minutes since local midnight. */
  noon: number;
  /** Day length, minutes. */
  length: number;
  /** Elevation at solar noon, degrees, flat horizon, no refraction. */
  elevation: number;
  /** Noon shadow length of a building `shadowHeight` meters tall, in meters. */
  shadow: number;
}

function dayAt(date: string, lng: number, lat: number, tz: number, h: number): SunDay | null {
  const a = almanac(date, [lng, lat], tz);
  if (![a.sunrise, a.sunset, a.noon].every(Number.isFinite) || a.sunrise < 0 || a.sunset >= 1440) return null;
  const elevation = noonElevation(date, [lng, lat], tz);
  return { date, sunrise: a.sunrise, sunset: a.sunset, noon: a.noon, length: a.sunset - a.sunrise, elevation, shadow: h / Math.tan((elevation * Math.PI) / 180) };
}

/** The Sun on one local date at the place, in the place's IANA zone. null in a polar day or night, or when the
 *  event falls outside the local calendar day. */
export function sunDay(date: string, where: LngLatLike, timeZone: string, shadowHeight = DEFAULT_SHADOW_HEIGHT_M): SunDay | null {
  const [lng, lat] = lngLatOf(where);
  return dayAt(date, lng, lat, zoneHours(date, timeZone), shadowHeight);
}

/** The same day in LOCAL MEAN SOLAR TIME (longitude / 15 hours east of UTC), for a point whose time zone is unknown.
 *  No zone is guessed: the minutes are solar. null in a polar day or night. */
export function sunDaySolar(date: string, where: LngLatLike, shadowHeight = DEFAULT_SHADOW_HEIGHT_M): SunDay | null {
  const [lng, lat] = lngLatOf(where);
  return dayAt(date, lng, lat, lng / 15, shadowHeight);
}

/** Why a date has no sunrise at a place (`[lng, lat]` or `{ lng, lat }`; only its latitude counts): the Sun stays up
 *  ('day') or down ('night') all day; null when it rises and sets. */
export function polarAt(date: string, where: LngLatLike): 'day' | 'night' | null {
  const [, lat] = lngLatOf(where);
  const [y, m, d] = date.split('-').map(Number), r = Math.PI / 180;
  const { dec } = sunAt(y, m, d, 0.5, 0);
  const cosH = Math.cos(90.833 * r) / (Math.cos(lat * r) * Math.cos(dec * r)) - Math.tan(lat * r) * Math.tan(dec * r);
  return cosH > 1 ? 'night' : cosH < -1 ? 'day' : null;
}
