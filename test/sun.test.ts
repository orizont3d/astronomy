// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { lightStops, nearestSunEvent, sunDay, sunPosition, sunTimes, sunPath, solsticeDays, placeTime, noonElevation, almanac } from '../src/index.js';

const CLUJ = { lat: 46.7697, lng: 23.5899, tz: 'Europe/Bucharest' };
const min = (d: Date) => d.getTime() / 60000;

describe('sunPosition (independent checks)', () => {
  it('at the equinox, solar noon on the equator: the Sun is at the zenith (altitude ~90, tolerance 1 degree)', () => {
    const t = sunTimes('2026-03-20', [0, 0], 'UTC');
    expect(sunPosition(t.solarNoon, [0, 0]).altitude).toBeGreaterThan(89);
  });
  it('at the June solstice solar noon in Cluj: altitude 66.7 degrees (90 - 46.77 + 23.44, tolerance 0.3), due south', () => {
    const t = sunTimes('2026-06-21', [CLUJ.lng, CLUJ.lat], CLUJ.tz);
    const p = sunPosition(t.solarNoon, [CLUJ.lng, CLUJ.lat]);
    expect(Math.abs(p.altitude - 66.7)).toBeLessThan(0.3);
    expect(Math.abs(p.azimuth - 180)).toBeLessThan(1);
  });
  it('at the December solstice solar noon in Cluj: altitude 19.8 degrees', () => {
    const t = sunTimes('2026-12-21', [CLUJ.lng, CLUJ.lat], CLUJ.tz);
    expect(Math.abs(sunPosition(t.solarNoon, [CLUJ.lng, CLUJ.lat]).altitude - 19.8)).toBeLessThan(0.3);
  });
  it('azimuth is 0..360 clockwise from north: east in the morning, west in the evening', () => {
    const t = sunTimes('2026-09-23', [CLUJ.lng, CLUJ.lat], CLUJ.tz);
    expect(Math.abs(sunPosition(t.sunrise!, [CLUJ.lng, CLUJ.lat]).azimuth - 90)).toBeLessThan(3);
    expect(Math.abs(sunPosition(t.sunset!, [CLUJ.lng, CLUJ.lat]).azimuth - 270)).toBeLessThan(3);
  });
});

describe('sunTimes', () => {
  it('agrees with the NOAA formulas to 2 minutes and the twilights are in order', () => {
    const date = '2026-11-05';
    const t = sunTimes(date, [CLUJ.lng, CLUJ.lat], CLUJ.tz);
    const a = sunDay(date, [CLUJ.lng, CLUJ.lat], CLUJ.tz)!;
    const midnight = min(placeTime(`${date}T00:00`, CLUJ.tz));
    expect(Math.abs(min(t.sunrise!) - midnight - a.sunrise)).toBeLessThan(2);
    expect(Math.abs(min(t.sunset!) - midnight - a.sunset)).toBeLessThan(2);
    expect(Math.abs(min(t.solarNoon) - midnight - a.noon)).toBeLessThan(2);
    const order = [t.astronomicalDawn, t.nauticalDawn, t.civilDawn, t.sunrise, t.goldenHourMorningEnd, t.solarNoon, t.goldenHourEveningStart, t.sunset, t.civilDusk, t.nauticalDusk, t.astronomicalDusk].map((d) => d!.getTime());
    expect(order).toEqual([...order].sort((x, y) => x - y));
    expect(t.polar).toBeNull();
  });
  it('civil twilight at the equator at an equinox lasts about 20 minutes (tolerance 5)', () => {
    const t = sunTimes('2026-03-20', [0, 0], 'UTC');
    expect(Math.abs((min(t.sunrise!) - min(t.civilDawn!)) - 20)).toBeLessThan(5);
  });
  it('Svalbard: polar day and polar night give null events and a reason, never a guess', () => {
    const june = sunTimes('2026-06-21', [15.6, 78.2], 'Arctic/Longyearbyen');
    expect(june.polar).toBe('day');
    expect(june.sunrise).toBeNull();
    expect(june.sunset).toBeNull();
    const dec = sunTimes('2026-12-21', [15.6, 78.2], 'Arctic/Longyearbyen');
    expect(dec.polar).toBe('night');
    expect(dec.sunrise).toBeNull();
  });
  it('white nights: at 60 N in June the Sun rises and sets but astronomical dusk is null', () => {
    const t = sunTimes('2026-06-21', [25, 60], 'Europe/Helsinki');
    expect(t.sunrise).not.toBeNull();
    expect(t.astronomicalDusk).toBeNull();
  });
  it('lightStops are in local clock order and skip what the Sun does not reach', () => {
    const s = lightStops('2026-10-18', [CLUJ.lng, CLUJ.lat], CLUJ.tz);
    expect(s.map((x) => x.id)).toEqual(['sunrise', 'morning', 'noon', 'golden', 'sunset', 'night']);
    expect(s.map((x) => x.hours)).toEqual([...s.map((x) => x.hours)].sort((a, b) => a - b));
    const polar = lightStops('2026-12-21', [15.6, 78.2], 'Arctic/Longyearbyen').map((x) => x.id);
    expect(polar).not.toContain('sunrise');
    expect(polar).not.toContain('sunset');
  });
  it('nearestSunEvent gives signed minutes', () => {
    const t = sunTimes('2026-10-18', [CLUJ.lng, CLUJ.lat], CLUJ.tz);
    const e = nearestSunEvent(new Date(t.sunset!.getTime() - 12 * 60000), [CLUJ.lng, CLUJ.lat], CLUJ.tz)!;
    expect(e.id).toBe('sunset');
    expect(e.minutes).toBeCloseTo(12, 5);
    const after = nearestSunEvent(new Date(t.sunset!.getTime() + 5 * 60000), [CLUJ.lng, CLUJ.lat], CLUJ.tz)!;
    expect(after.minutes).toBeCloseTo(-5, 5);
  });
});

describe('noaa', () => {
  it('Cluj 5 Nov 2026 matches the NOAA calculator values', () => {
    const a = almanac('2026-11-05', [23.59, 46.77], 2);
    expect(Math.abs(a.sunrise - (7 * 60 + 13 + 42 / 60))).toBeLessThan(0.05);
    expect(noonElevation('2026-03-20', [0, 0], 0)).toBeGreaterThan(89.5);
  });
});

const maxAlt = (p: ReturnType<typeof sunPath>) => Math.max(...p.map((x) => x.alt));

describe('sunPath', () => {
  it('peaks near 90 - lat + 23.4 at the June solstice and 90 - lat - 23.4 at the December one', () => {
    expect(maxAlt(sunPath(new Date('2026-06-21T00:00:00Z'), [CLUJ.lng, CLUJ.lat]))).toBeCloseTo(66.7, 0);
    expect(maxAlt(sunPath(new Date('2026-12-21T00:00:00Z'), [CLUJ.lng, CLUJ.lat]))).toBeCloseTo(19.8, 0);
  });
  it('keeps only the points above the horizon, rising in the east and setting in the west', () => {
    const p = sunPath(new Date('2026-10-18T00:00:00Z'), [CLUJ.lng, CLUJ.lat]);
    expect(p.every((x) => x.alt > 0 && x.v[1] > 0)).toBe(true);
    expect(p[0].v[0]).toBeGreaterThan(0);
    expect(p[p.length - 1].v[0]).toBeLessThan(0);
    const noon = p.reduce((a, b) => (b.alt > a.alt ? b : a));
    expect(noon.v[2]).toBeGreaterThan(0);
  });
  it('unit vectors, ordered in time, `step` minutes apart', () => {
    const p = sunPath(new Date('2026-10-18T00:00:00Z'), [CLUJ.lng, CLUJ.lat], 10);
    for (const x of p) expect(Math.hypot(...x.v)).toBeCloseTo(1, 6);
    for (let i = 1; i < p.length; i++) expect(p[i].t.getTime() - p[i - 1].t.getTime()).toBe(10 * 60000);
  });
  it('rejects a step that would never end', () => {
    expect(() => sunPath(new Date(), [0, 0], 0)).toThrow(RangeError);
  });
  it('solsticeDays gives the solstices of the year of a date', () => {
    const [june, dec] = solsticeDays(new Date('2026-10-18T12:00:00Z'));
    expect(june.toISOString().slice(0, 10)).toBe('2026-06-21');
    expect(dec.toISOString().slice(0, 10)).toBe('2026-12-21');
  });
});
