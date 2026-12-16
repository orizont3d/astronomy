// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { DEFAULT_SHADOW_HEIGHT_M, polarAt, sunDay, sunDaySolar } from '../src/index.js';

const CLUJ: [number, number] = [23.59, 46.77];

describe('sun-day', () => {
  it('the zone variant gives the almanac of Cluj (46.77 N 23.59 E) on 5 Nov 2026', () => {
    const d = sunDay('2026-11-05', [CLUJ[0], CLUJ[1]], 'Europe/Bucharest')!;
    // NOAA calculator values: sunrise 07:13:42, sunset 17:04:40 (tolerance 3 s)
    expect(Math.abs(d.sunrise - (7 * 60 + 13 + 42 / 60))).toBeLessThan(0.05);
    expect(Math.abs(d.sunset - (17 * 60 + 4 + 40 / 60))).toBeLessThan(0.05);
    expect(d.length).toBeCloseTo(d.sunset - d.sunrise, 9);
    expect(d.shadow).toBeCloseTo(DEFAULT_SHADOW_HEIGHT_M / Math.tan((d.elevation * Math.PI) / 180), 9);
    expect(sunDay('2026-11-05', [CLUJ[0], CLUJ[1]], 'Europe/Bucharest', 20)!.shadow).toBeCloseTo(d.shadow * 2, 9);
  });

  it('Cluj at the June solstice: noon elevation 90 - lat + 23.44, day length from the hour-angle formula (+-6 min)', () => {
    const d = sunDay('2026-06-21', [CLUJ[0], CLUJ[1]], 'Europe/Bucharest')!;
    expect(Math.abs(d.elevation - (90 - 46.77 + 23.44))).toBeLessThan(0.05);
    // independent: cos H = (sin(-0.833) - sin(phi) sin(dec)) / (cos(phi) cos(dec)), length = 2H / 15 hours
    const r = Math.PI / 180, phi = 46.77 * r, dec = 23.44 * r;
    const H = Math.acos((Math.sin(-0.833 * r) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec))) / r;
    expect(Math.abs(d.length - (2 * H * 4))).toBeLessThan(6);
    expect(d.length).toBeGreaterThan(940);
    expect(d.length).toBeLessThan(960);
  });

  it('Cluj at the December solstice: a short day, noon elevation 90 - lat - 23.44', () => {
    const d = sunDay('2026-12-21', [CLUJ[0], CLUJ[1]], 'Europe/Bucharest')!;
    expect(Math.abs(d.elevation - (90 - 46.77 - 23.44))).toBeLessThan(0.05);
    expect(d.length).toBeGreaterThan(500);
    expect(d.length).toBeLessThan(520);
  });

  it('solar time: the same day length as with the zone, noon within the equation of time of 12:00', () => {
    for (const date of ['2027-03-20', '2027-06-21', '2027-12-21']) {
      const z = sunDay(date, [CLUJ[0], CLUJ[1]], 'Europe/Bucharest')!, s = sunDaySolar(date, [CLUJ[0], CLUJ[1]])!;
      expect(Math.abs(s.length - z.length)).toBeLessThan(0.5);
      expect(Math.abs(s.noon - 720)).toBeLessThan(17);
      expect(Math.abs(s.elevation - z.elevation)).toBeLessThan(0.05);
    }
  });

  it('solar time does not depend on the longitude, only the latitude', () => {
    const a = sunDaySolar('2027-06-21', [-150, 40])!, b = sunDaySolar('2027-06-21', [150, 40])!;
    expect(Math.abs(a.length - b.length)).toBeLessThan(1);
    expect(Math.abs(a.noon - b.noon)).toBeLessThan(1);
  });

  it('the equator has about twelve hours on a solstice; the south has its long day in December', () => {
    expect(Math.abs(sunDaySolar('2027-06-21', [0, 0])!.length - 727)).toBeLessThan(6);
    expect(sunDaySolar('2027-12-21', [151.2, -33.87])!.length).toBeGreaterThan(sunDaySolar('2027-06-21', [151.2, -33.87])!.length);
  });

  it('a polar day or night gives null, and polarAt says which', () => {
    expect(sunDaySolar('2027-06-21', [15.6, 78.2])).toBeNull();
    expect(polarAt('2027-06-21', [0, 78.2])).toBe('day');
    expect(sunDaySolar('2027-12-21', [15.6, 78.2])).toBeNull();
    expect(polarAt('2027-12-21', [0, 78.2])).toBe('night');
    expect(polarAt('2027-06-21', [0, 46.77])).toBeNull();
    expect(polarAt('2027-06-21', [0, -78])).toBe('night');
  });
});
