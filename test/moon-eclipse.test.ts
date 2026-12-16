// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { eclipseAt, eclipseOfDay, moonPhase, nextEclipse, obscuration, PHASE_NAMES, sunRadius } from '../src/index.js';

const CLUJ = [23.59, 46.77] as const; // [lng, lat]
const mins = (a: Date, b: number) => Math.abs(a.getTime() - b) / 60000;

describe('the Moon\'s phase', () => {
  it('is full and new on known 2026 dates', () => {
    expect(moonPhase(new Date('2026-10-26T04:00Z')).index).toBe(4);
    expect(moonPhase(new Date('2026-10-26T04:00Z')).lit).toBeGreaterThan(0.99);
    const fresh = moonPhase(new Date('2026-11-09T07:00Z'));
    expect(fresh.index).toBe(0);
    expect(fresh.age).toBeLessThan(1);
  });
  it('independent: new Moon 2000-01-06 18:14 UTC, full Moon 2000-01-21 04:40 UTC, new Moon 2024-04-08 18:21 UTC (tolerance: lit share, a few hours)', () => {
    expect(moonPhase(new Date('2000-01-06T18:14:00Z')).lit).toBeLessThan(0.01);
    expect(moonPhase(new Date('2000-01-21T04:40:00Z')).lit).toBeGreaterThan(0.99);
    expect(moonPhase(new Date('2024-04-08T18:21:00Z')).lit).toBeLessThan(0.01);
    // a day later it is a thin waxing crescent
    const next = moonPhase(new Date('2024-04-09T18:21:00Z'));
    expect(next.waxing).toBe(true);
    expect(next.lit).toBeGreaterThan(0.01);
    expect(next.lit).toBeLessThan(0.1);
  });
  it('tells waxing from waning and names the phases', () => {
    const before = moonPhase(new Date('2026-10-20T00:00Z')), after = moonPhase(new Date('2026-11-01T00:00Z'));
    expect(before.waxing).toBe(true);
    expect(after.waxing).toBe(false);
    expect(before.name).toBe('first quarter');
    expect(after.name).toBe('last quarter');
    expect(PHASE_NAMES).toHaveLength(8);
  });
});

describe('solar eclipses', () => {
  it('overlaps two discs', () => {
    expect(obscuration(3, 1, 1)).toBe(0);
    expect(obscuration(0, 1, 1.05)).toBe(1);
    expect(obscuration(0, 1, 0.9)).toBeCloseTo(0.81, 6);
    expect(obscuration(1, 1, 1)).toBeCloseTo(0.391, 3);
  });
  it('gives the Sun a larger disc in January than in July', () => {
    expect(sunRadius(new Date(Date.UTC(2027, 0, 3)))).toBeGreaterThan(sunRadius(new Date(Date.UTC(2027, 6, 4))));
  });
  it('finds the partial eclipse of 2 Aug 2027 over Cluj: maximum ~12:25 local, magnitude ~0.55, ~39% hidden', () => {
    const e = eclipseOfDay(new Date(Date.UTC(2027, 7, 2)), CLUJ)!;
    expect(e).not.toBeNull();
    expect(mins(e.max, Date.UTC(2027, 7, 2, 9, 25))).toBeLessThan(6);
    expect(e.magnitude).toBeGreaterThan(0.52);
    expect(e.magnitude).toBeLessThan(0.58);
    expect(e.obscured).toBeGreaterThan(0.34);
    expect(e.obscured).toBeLessThan(0.46);
    expect(mins(e.start, Date.UTC(2027, 7, 2, 8, 22))).toBeLessThan(8);
    expect(mins(e.end, Date.UTC(2027, 7, 2, 10, 34))).toBeLessThan(8);
  });
  it('historical, 21 Aug 2017 at Carbondale, Illinois (37.7728 N, 89.2181 W): maximum 18:20 UTC (tolerance 6 min), at least 99% hidden', () => {
    const e = eclipseOfDay(new Date(Date.UTC(2017, 7, 21)), [-89.2181, 37.7728])!;
    expect(e).not.toBeNull();
    expect(mins(e.max, Date.UTC(2017, 7, 21, 18, 20))).toBeLessThan(6);
    expect(e.obscured).toBeGreaterThan(0.99);
    // published contacts at Carbondale: first 16:57 UTC, last 19:40 UTC (tolerance 10 min)
    expect(mins(e.start, Date.UTC(2017, 7, 21, 16, 57))).toBeLessThan(10);
    expect(mins(e.end, Date.UTC(2017, 7, 21, 19, 40))).toBeLessThan(10);
  });
  it('historical, 8 Apr 2024 at Dallas (32.78 N, 96.80 W): maximum ~18:42 UTC (tolerance 6 min), at least 98% hidden', () => {
    const e = eclipseOfDay(new Date(Date.UTC(2024, 3, 8)), [-96.8, 32.78])!;
    expect(e).not.toBeNull();
    expect(mins(e.max, Date.UTC(2024, 3, 8, 18, 42))).toBeLessThan(6);
    expect(e.obscured).toBeGreaterThan(0.98);
  });
  it('sees nothing on an ordinary day', () => {
    expect(eclipseOfDay(new Date(Date.UTC(2027, 7, 10)), CLUJ)).toBeNull();
    expect(eclipseAt(new Date(Date.UTC(2027, 7, 10, 10)), CLUJ).obscured).toBe(0);
  });
  it('names 2 Aug 2027 as the next one from late 2026', () => {
    expect(nextEclipse(new Date(Date.UTC(2026, 9, 20)), CLUJ, 400)!.max.toISOString().slice(0, 10)).toBe('2027-08-02');
  });
});
