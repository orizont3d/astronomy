// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// The sky seen from a place: altitude of any sky position, the Sun's altitude by the JPL elements, what is up, and
// the search for the first night (or day) moment after a given one.
import { gmst } from './globe.js';
import { lngLatOf, type LngLatLike } from './place.js';
import { moonEquatorial, moonLit } from './moon.js';
import { equatorial, PLANETS, type SkyPlanet } from './planets.js';

const RAD = Math.PI / 180;

/** Altitude above the horizon (degrees) of a sky position (RA in hours, Dec in degrees) at `date`, seen from a place
 *  (`[lng, lat]` or `{ lng, lat }`). */
export function altitude(raHours: number, decDeg: number, date: Date, where: LngLatLike): number {
  const [lng, lat] = lngLatOf(where);
  const hourAngle = (gmst(date) + lng - raHours * 15) * RAD;
  const phi = lat * RAD, dec = decDeg * RAD;
  return Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hourAngle)) / RAD;
}

/** The Sun's altitude (degrees, geometric, no refraction) from the JPL elements. Use `sunPosition` (suncalc) for the refraction-corrected one. */
export function sunAltitude(date: Date, where: LngLatLike): number {
  const s = equatorial('sun', date);
  return altitude(s.ra, s.dec, date, where);
}

/** What is in the sky at a place and instant (`skyAt`). Altitudes are geometric: no refraction. */
export interface SkyMoment {
  /** Share of the Moon's disk that is lit, 0..1. */
  moonLit: number;
  /** The Sun's altitude in degrees, as `sunAltitude` gives it. */
  sunAltitude: number;
  /** Planets above the horizon, brightest kinds first. */
  planets: SkyPlanet[];
  /** The Moon's center is above the horizon. */
  moonUp: boolean;
}

/** The Moon, the Sun and the planets above the horizon at an instant and a place (`[lng, lat]` or `{ lng, lat }`). */
export function skyAt(date: Date, where: LngLatLike): SkyMoment {
  const ll = lngLatOf(where);
  const moon = moonEquatorial(date);
  const order: SkyPlanet[] = ['venus', 'jupiter', 'mars', 'saturn', 'mercury', 'uranus', 'neptune'];
  return {
    moonLit: moonLit(date),
    sunAltitude: sunAltitude(date, ll),
    planets: order.filter((id) => PLANETS.includes(id) && (() => { const e = equatorial(id, date); return altitude(e.ra, e.dec, date, ll) > 0; })()),
    moonUp: altitude(moon.ra, moon.dec, date, ll) > 0,
  };
}

const STEP = 10 * 60 * 1000;

/** `date` itself if it is already night at the place (`[lng, lat]` or `{ lng, lat }`) (the Sun at or under `limit`, default -18: astronomical night),
 *  else the first night moment after it within 24 h, else the darkest moment of those 24 h. */
export function nightAt(date: Date, where: LngLatLike, limit = -18): { when: Date; shifted: boolean } {
  const ll = lngLatOf(where);
  if (sunAltitude(date, ll) <= limit) return { when: date, shifted: false };
  let darkest = date, low = Infinity;
  for (let t = date.getTime() + STEP; t <= date.getTime() + 86400000; t += STEP) {
    const d = new Date(t);
    const a = sunAltitude(d, ll);
    if (a <= limit) return { when: d, shifted: true };
    if (a < low) { low = a; darkest = d; }
  }
  return { when: darkest, shifted: true };
}

/** `date` itself if the Sun is at least `minAlt` degrees up at the place (`[lng, lat]` or `{ lng, lat }`), else the next moment it is (or the highest one within 24 h). */
export function dayAt(date: Date, where: LngLatLike, minAlt = 20): { when: Date; shifted: boolean } {
  const ll = lngLatOf(where);
  if (sunAltitude(date, ll) >= minAlt) return { when: date, shifted: false };
  let best = date, high = -Infinity;
  for (let t = date.getTime() + STEP; t <= date.getTime() + 86400000; t += STEP) {
    const d = new Date(t);
    const a = sunAltitude(d, ll);
    if (a >= minAlt) return { when: d, shifted: true };
    if (a > high) { high = a; best = d; }
  }
  return { when: best, shifted: true };
}
