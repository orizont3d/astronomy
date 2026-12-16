// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// A place is one argument, in the order MapLibre and GeoJSON (RFC 7946) use: [lng, lat] or { lng, lat }.
import { getPosition } from 'suncalc';
import { describe, expect, it } from 'vitest';
import {
  almanac, dayAt, eclipseAt, eclipseOfDay, lightStops, lngLatOf, nearestSunEvent, nextEclipse, nightAt, noonElevation, polarAt,
  seasonOf, skyAt, sunAltitude, sunDay, sunDaySolar, sunPath, sunPosition, sunTimes, toUnitSphere, altitude, type LngLatLike,
} from '../src/index.js';

const CLUJ: [number, number] = [23.5899, 46.7697];
const SYDNEY: [number, number] = [151.2093, -33.8688];
const noon = new Date('2026-06-21T10:00:00Z');
const forms = (p: [number, number]): LngLatLike[] => [p, { lng: p[0], lat: p[1] }, { lon: p[0], lat: p[1] }];

describe('a place is a LngLatLike', () => {
  it('[lng, lat], { lng, lat } and { lon, lat } give the same result in every function, longitude first', () => {
    const results = forms(CLUJ).map((w) => JSON.stringify([
      sunPosition(noon, w), sunTimes('2026-06-21', w, 'Europe/Bucharest'), nearestSunEvent(noon, w, 'Europe/Bucharest'),
      lightStops('2026-06-21', w, 'Europe/Bucharest'), sunDay('2026-06-21', w, 'Europe/Bucharest'), sunDaySolar('2026-06-21', w),
      polarAt('2026-06-21', w), seasonOf('2026-06-21', w), almanac('2026-06-21', w, 3), noonElevation('2026-06-21', w, 3),
      sunPath(noon, w, 60).length, eclipseAt(noon, w), sunAltitude(noon, w), skyAt(noon, w), nightAt(noon, w), dayAt(noon, w),
      altitude(6, 20, noon, w), toUnitSphere(w),
    ]));
    expect(new Set(results).size).toBe(1);
  });
  it('the order is longitude first: the same as suncalc given (lat, lng)', () => {
    const p = getPosition(noon, CLUJ[1], CLUJ[0]);
    expect(sunPosition(noon, CLUJ).altitude).toBeCloseTo(p.altitude, 9);
  });
  it('a MapLibre LngLat (an object with lng and lat) is a place as it is', () => {
    class LngLat { constructor(readonly lng: number, readonly lat: number) {} }
    expect(sunPosition(noon, new LngLat(...CLUJ))).toEqual(sunPosition(noon, CLUJ));
  });
  it('a pair given the other way round, [lat, lng], is refused when the latitude cannot be one, with the order in words', () => {
    const swapped: [number, number] = [SYDNEY[1], SYDNEY[0]];
    expect(() => sunPosition(noon, swapped)).toThrow(RangeError);
    expect(() => sunPosition(noon, swapped)).toThrow(/^astronomy: latitude must be in -90\.\.90, got 151\.2093.*\[lng, lat\]/);
    expect(() => sunTimes('2026-06-21', swapped, 'Australia/Sydney')).toThrow(RangeError);
    expect(() => seasonOf('2026-06-21', swapped)).toThrow(RangeError);
    expect(() => eclipseOfDay(noon, swapped)).toThrow(RangeError);
    expect(() => nextEclipse(noon, swapped, 1)).toThrow(RangeError);
  });
  it('what is not a place is a TypeError: two numbers in place of one place, a pair too short, a missing or NaN number', () => {
    const bad: unknown[] = [46.77, [23.6], { lat: 46.77 }, { lng: 23.6 }, [NaN, 46.77], [23.6, Infinity], null, undefined, '23.6,46.77'];
    for (const b of bad) expect(() => sunPosition(noon, b as never), JSON.stringify(b)).toThrow(TypeError);
    expect(() => lngLatOf(46.77 as never)).toThrow(/^astronomy: a place is \[lng, lat\] or \{ lng, lat \}/);
  });
  it('lngLatOf gives [lng, lat]; any finite longitude is kept, as MapLibre keeps it', () => {
    expect(lngLatOf({ lon: 200, lat: -10 })).toEqual([200, -10]);
    expect(lngLatOf([-0.1, 51.5])).toEqual([-0.1, 51.5]);
  });
});
