// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// The Sun at a place and moment (position from suncalc, BSD-2) and the events of its day: sunrise, sunset, solar noon,
// civil / nautical / astronomical twilight, the golden hours.
import { getPosition, getTimes } from 'suncalc';
import { lngLatOf, type LngLatLike } from './place.js';
import { placeTime, wallClock, zoneHours } from './time.js';

/** The Sun's position at a place (`[lng, lat]` or `{ lng, lat }`): altitude in degrees above the horizon
 *  (refraction-corrected), azimuth in degrees clockwise from north, 0..360. */
export function sunPosition(instant: Date, where: LngLatLike): { altitude: number; azimuth: number } {
  const [lng, lat] = lngLatOf(where);
  const p = getPosition(instant, lat, lng);
  return { altitude: p.altitude, azimuth: ((p.azimuth % 360) + 360) % 360 };
}

/** The Sun's events of one local date, as instants (from `sunTimes`); null for a moment the Sun does not reach that day. */
export interface SunTimes {
  /** Sunrise; null when the Sun does not rise that day. */
  sunrise: Date | null;
  /** Sunset; null when the Sun does not set that day. */
  sunset: Date | null;
  /** Solar noon, the Sun at its highest; always given. */
  solarNoon: Date;
  /** The Sun 6 degrees under the horizon. */
  civilDawn: Date | null;
  /** The same in the evening: civil twilight ends. */
  civilDusk: Date | null;
  /** 12 degrees. */
  nauticalDawn: Date | null;
  /** The same in the evening: nautical twilight ends. */
  nauticalDusk: Date | null;
  /** 18 degrees. */
  astronomicalDawn: Date | null;
  /** The same in the evening: astronomical twilight ends and the night begins. */
  astronomicalDusk: Date | null;
  /** The morning's golden hour ends (the Sun 6 degrees up). */
  goldenHourMorningEnd: Date | null;
  /** The evening's golden hour begins (the Sun 6 degrees up). */
  goldenHourEveningStart: Date | null;
  /** The Sun stays up ('day') or down ('night') the whole day; null when it rises and sets. */
  polar: 'day' | 'night' | null;
}

const valid = (d: Date | null | undefined): Date | null => (d instanceof Date && !Number.isNaN(d.getTime()) ? d : null);

/** The events of one local calendar date ('YYYY-MM-DD') at a place (`[lng, lat]` or `{ lng, lat }`), as instants.
 *  A moment the Sun does not reach that day (polar day / night, white nights) is null, never a guess. */
export function sunTimes(date: string, where: LngLatLike, timeZone: string): SunTimes {
  const [lng, lat] = lngLatOf(where);
  const noon = placeTime(`${date}T12:00`, timeZone);
  const t = getTimes(noon, lat, lng, undefined, zoneHours(date, timeZone) * 60);
  return {
    sunrise: valid(t.sunrise), sunset: valid(t.sunset), solarNoon: t.solarNoon,
    civilDawn: valid(t.dawn), civilDusk: valid(t.dusk),
    nauticalDawn: valid(t.nauticalDawn), nauticalDusk: valid(t.nauticalDusk),
    astronomicalDawn: valid(t.nightEnd), astronomicalDusk: valid(t.night),
    goldenHourMorningEnd: valid(t.goldenHourEnd), goldenHourEveningStart: valid(t.goldenHour),
    polar: t.alwaysUp ? 'day' : t.alwaysDown ? 'night' : null,
  };
}

/** The nearest sunrise or sunset to an instant: which, and the signed minutes until it (negative once passed). null when none that day. */
export function nearestSunEvent(instant: Date, where: LngLatLike, timeZone: string): { id: 'sunrise' | 'sunset'; minutes: number } | null {
  const times = sunTimes(wallClock(instant, timeZone).date, where, timeZone);
  const events = ([['sunrise', times.sunrise], ['sunset', times.sunset]] as const).filter((e): e is readonly ['sunrise' | 'sunset', Date] => e[1] !== null);
  const best = events.map(([id, d]) => ({ id, minutes: (d.getTime() - instant.getTime()) / 60000 })).sort((a, b) => Math.abs(a.minutes) - Math.abs(b.minutes))[0];
  return best ?? null;
}

/** A stop of `lightStops`: 'morning' = the morning's golden hour ends, 'golden' = the evening's begins, 'night' = nautical dusk ends. */
export type LightId = 'sunrise' | 'morning' | 'noon' | 'golden' | 'sunset' | 'night';
/** One moment of the day's light. */
export interface LightStop {
  /** Which moment. */
  id: LightId;
  /** The instant. */
  time: Date;
  /** The local clock time as a decimal hour (18.5 is 18:30). */
  hours: number;
}

/** The light of the day in one row: sunrise, the end of the morning's golden hour, solar noon, the evening's golden
 *  hour, sunset, and the end of nautical dusk. `hours` is the local clock time as a decimal. Moments the Sun does not reach are left out. */
export function lightStops(date: string, where: LngLatLike, timeZone: string): LightStop[] {
  const t = sunTimes(date, where, timeZone);
  const at: [LightId, Date | null][] = [['sunrise', t.sunrise], ['morning', t.goldenHourMorningEnd], ['noon', t.solarNoon], ['golden', t.goldenHourEveningStart], ['sunset', t.sunset], ['night', t.nauticalDusk]];
  return at.filter((e): e is [LightId, Date] => e[1] !== null).map(([id, d]) => {
    const w = wallClock(d, timeZone);
    return { id, time: d, hours: w.hours + w.minutes / 60 };
  });
}
