// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { clockLabel, localIso, placeSeconds, placeTime, utcToLocalIso, wallClock, zoneHours } from '../src/index.js';

describe('placeTime', () => {
  it('turns local wall-clock time into the right instant (EET winter, EEST summer, New York)', () => {
    expect(placeTime('2026-11-17T12:00', 'Europe/Bucharest').toISOString()).toBe('2026-11-17T10:00:00.000Z');
    expect(placeTime('2026-07-01T12:00', 'Europe/Bucharest').toISOString()).toBe('2026-07-01T09:00:00.000Z');
    expect(placeTime('2026-11-01T21:30', 'America/New_York').toISOString()).toBe('2026-11-02T02:30:00.000Z');
  });
  it('lands right next to a DST change (Bucharest 2026-03-29: 03:00 jumps to 04:00)', () => {
    expect(placeTime('2026-03-29T02:30', 'Europe/Bucharest').toISOString()).toBe('2026-03-29T00:30:00.000Z');
    expect(placeTime('2026-03-29T04:30', 'Europe/Bucharest').toISOString()).toBe('2026-03-29T01:30:00.000Z');
  });
  it('round-trips through wallClock', () => {
    expect(wallClock(placeTime('2026-10-25T18:45', 'Europe/Bucharest'), 'Europe/Bucharest')).toEqual({ date: '2026-10-25', hours: 18, minutes: 45 });
  });
  it('labels a time without touching the machine clock', () => {
    expect(clockLabel('2026-11-17T07:05', 'Europe/Bucharest')).toBe('07:05');
    expect(clockLabel(new Date('2026-11-17T05:05:00Z'), 'Europe/Bucharest')).toBe('07:05');
  });
  it('counts the seconds from the place midnight, whatever the machine zone', () => {
    const at = new Date('2026-11-05T15:30:20Z');
    expect(placeSeconds(at, 'America/New_York')).toBe(10 * 3600 + 30 * 60 + 20);
    expect(placeSeconds(at, 'Europe/Bucharest')).toBe(17 * 3600 + 30 * 60 + 20);
  });
  it('zone hours include DST and half-hour zones', () => {
    expect(zoneHours('2026-01-15', 'Europe/Bucharest')).toBe(2);
    expect(zoneHours('2026-07-15', 'Europe/Bucharest')).toBe(3);
    expect(zoneHours('2026-07-15', 'Asia/Kolkata')).toBe(5.5);
  });
  it('local ISO from UTC, summer and winter; missing or bad input is undefined', () => {
    expect(utcToLocalIso('2026-10-21T18:29:27Z', 'Europe/Bucharest')).toBe('2026-10-21T21:29');
    expect(utcToLocalIso('2026-10-21T18:29:27Z', 'America/New_York')).toBe('2026-10-21T14:29');
    expect(utcToLocalIso('2026-11-02T00:30:00Z', 'Europe/Bucharest')).toBe('2026-11-02T02:30');
    expect(utcToLocalIso(undefined, 'Europe/Bucharest')).toBeUndefined();
    expect(utcToLocalIso('not a date', 'Europe/Bucharest')).toBeUndefined();
    expect(localIso(new Date('2026-07-01T09:00:00Z'), 'Europe/Bucharest')).toBe('2026-07-01T12:00');
  });
});
