// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { dateOfDay, dayOfYear, daysIn, seasonOf, seasonTicks, withDay } from '../src/index.js';

describe('season', () => {
  it('day of the year, both ways, leap years counted', () => {
    expect(dayOfYear('2026-01-01')).toBe(1);
    expect(dayOfYear('2026-10-20')).toBe(293);
    expect(dateOfDay(2026, 293)).toBe('2026-10-20');
    expect(daysIn(2028)).toBe(366);
    expect(daysIn(2100)).toBe(365);
    expect(dateOfDay(2028, 60)).toBe('2028-02-29');
    expect(dateOfDay(2026, 400)).toBe('2026-12-31');
  });
  it('moving the day keeps the hour', () => {
    expect(withDay('2026-10-20T18:42', dayOfYear('2026-06-21'))).toBe('2026-06-21T18:42');
  });
  it('the turning points are in order through the year', () => {
    const t = seasonTicks(2026).map((x) => x.day);
    expect(t).toEqual([...t].sort((a, b) => a - b));
    expect(t[1]).toBe(172);
  });
  it('seasonOf follows the hemisphere', () => {
    expect(seasonOf('2026-07-15', [0, 46.77])).toBe('summer');
    expect(seasonOf('2026-07-15', [0, -33.87])).toBe('winter');
    expect(seasonOf('2026-01-10', [0, 46.77])).toBe('winter');
    expect(seasonOf('2026-12-25', [0, 46.77])).toBe('winter');
    expect(seasonOf('2026-04-10', [0, 46.77])).toBe('spring');
    expect(seasonOf('2026-10-10', [0, 46.77])).toBe('autumn');
  });
});
