// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { altitude, cameraFromMatrix, dayAt, equatorial, gmst, heliocentric, moonEquatorial, nightAt, separation, skyAt, skyToEarth, subsolarPoint, sunAltitude, sunPosition, toUnitSphere, unpackCatalog, starPositions } from '../src/index.js';

describe('planets from the JPL approximate elements', () => {
  it('keeps the Earth about 1 au from the Sun', () => {
    const r = Math.hypot(...heliocentric('earth', new Date('2026-10-15T12:00:00Z')));
    expect(r).toBeGreaterThan(0.98);
    expect(r).toBeLessThan(1.02);
  });
  it('gives the Sun its known declination at the solstices, the equinox and mid-October', () => {
    const dec = (iso: string) => equatorial('sun', new Date(iso)).dec;
    expect(dec('2026-06-21T08:24:00Z')).toBeCloseTo(23.44, 1);
    expect(dec('2026-12-21T20:50:00Z')).toBeCloseTo(-23.44, 1);
    expect(Math.abs(dec('2026-03-20T14:46:00Z'))).toBeLessThan(0.2);
    expect(dec('2026-10-15T12:00:00Z')).toBeCloseTo(-8.5, 0);
  });
  it('finds the great conjunction of Jupiter and Saturn (21 Dec 2020, 0.1 degrees)', () => {
    const d = new Date('2020-12-21T18:00:00Z');
    expect(separation(equatorial('jupiter', d), equatorial('saturn', d))).toBeLessThan(0.3);
    const later = new Date('2021-03-21T18:00:00Z');
    expect(separation(equatorial('jupiter', later), equatorial('saturn', later))).toBeGreaterThan(3);
  });
  it('brings Mars to 0.415 au at the 2020 opposition (6 Oct 2020)', () => {
    const near = equatorial('mars', new Date('2020-10-06T14:00:00Z')).dist;
    expect(near).toBeGreaterThan(0.40);
    expect(near).toBeLessThan(0.43);
  });
  it('keeps Venus and Mercury close to the Sun', () => {
    for (let k = 0; k < 24; k++) {
      const d = new Date(Date.UTC(2026, k, 1));
      const sun = equatorial('sun', d);
      expect(separation(equatorial('venus', d), sun)).toBeLessThan(48);
      expect(separation(equatorial('mercury', d), sun)).toBeLessThan(28.5);
    }
  });
});

describe('globe math', () => {
  it('follows MapLibre: (0, 0) is +z, the north pole +y, 90 E is +x', () => {
    expect(toUnitSphere([0, 0])).toEqual([0, 0, 1]);
    expect(toUnitSphere([0, 90])[1]).toBeCloseTo(1, 12);
    expect(toUnitSphere([90, 0])[0]).toBeCloseTo(1, 12);
  });
  it('puts the sun over the Greenwich meridian at noon UTC, north in June and south in December', () => {
    const june = subsolarPoint(new Date('2026-06-21T12:00:00Z'));
    expect(Math.abs(june.lng)).toBeLessThan(1);
    expect(june.lat).toBeGreaterThan(23);
    expect(subsolarPoint(new Date('2026-12-21T12:00:00Z')).lat).toBeLessThan(-23);
    expect(Math.abs(subsolarPoint(new Date('2026-06-21T18:00:00Z')).lng + 90)).toBeLessThan(1);
    expect(subsolarPoint(new Date('2026-11-03T12:00:00Z')).lng).toBeLessThan(-3.5);
  });
  it('subsolar point at the March 2026 equinox (14:46 UTC): latitude ~0, longitude ~ -(14.77 - 12) * 15 - eot (tolerance 2 degrees)', () => {
    const p = subsolarPoint(new Date('2026-03-20T14:46:00Z'));
    expect(Math.abs(p.lat)).toBeLessThan(0.3);
    // equation of time on 20 March is about -7.5 minutes (Sun runs slow): the Sun is 1.9 degrees east of the mean position
    expect(Math.abs(p.lng - (-(14.77 - 12) * 15 + 1.9))).toBeLessThan(2);
  });
  it('subsolar point on 21 Aug 2017 at 18:25 UTC (eclipse day): latitude 11.8 N (tolerance 0.3)', () => {
    expect(Math.abs(subsolarPoint(new Date('2017-08-21T18:25:00Z')).lat - 11.8)).toBeLessThan(0.3);
  });
  it('the sun is overhead at the subsolar point (altitude within 0.5 degrees)', () => {
    const d = new Date('2026-09-10T07:00:00Z');
    const p = subsolarPoint(d);
    expect(sunAltitude(d, [p.lng, p.lat])).toBeGreaterThan(89.5);
    expect(sunPosition(d, [p.lng, p.lat]).altitude).toBeGreaterThan(88.5);
  });
  it('finds the eye of a perspective view matrix (built by hand, column-major, looking down -z from (0, 0, 3))', () => {
    const f = 1 / Math.tan((36 * Math.PI) / 360), near = 0.1, far = 50, aspect = 1.6;
    // projection * view, with view = translate(0, 0, -3)
    const proj = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
    const view = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -3, 1];
    const mul = (a: number[], b: number[]) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
    const inv = (m: number[]) => {
      // inverse of proj * view = view^-1 * proj^-1; invert each analytically
      const pi = [aspect / f, 0, 0, 0, 0, 1 / f, 0, 0, 0, 0, 0, (near - far) / (2 * far * near), 0, 0, -1, (far + near) / (2 * far * near)];
      const vi = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 3, 1];
      void m;
      return mul(vi, pi);
    };
    const eye = cameraFromMatrix(inv(mul(proj, view)));
    expect(eye[0]).toBeCloseTo(0, 6);
    expect(eye[1]).toBeCloseTo(0, 6);
    expect(eye[2]).toBeCloseTo(3, 6);
  });
});

describe('the sky over the Earth', () => {
  it('turns once per sidereal day; GMST at J2000.0 noon is 280.46 degrees', () => {
    const a = gmst(new Date('2026-10-14T00:00:00Z'));
    const b = gmst(new Date(new Date('2026-10-14T00:00:00Z').getTime() + 86164090.5));
    expect(Math.abs(((b - a + 540) % 360) - 180)).toBeLessThan(0.01);
    expect(gmst(new Date('2000-01-01T12:00:00Z'))).toBeCloseTo(280.46, 1);
  });
  it('puts a star with RA = GMST over Greenwich', () => {
    const date = new Date('2026-10-14T09:30:00Z');
    expect(skyToEarth(gmst(date) / 15, 20, date)).toEqual({ lng: expect.closeTo(0, 6), lat: 20 });
  });
  it('keeps the Moon within its band of declination', () => {
    for (let i = 0; i < 30; i++) {
      const m = moonEquatorial(new Date(Date.UTC(2026, 9, 1 + i)));
      expect(Math.abs(m.dec)).toBeLessThan(29);
      expect(m.ra).toBeGreaterThanOrEqual(0);
      expect(m.ra).toBeLessThan(24);
    }
  });
  it('altitude of the celestial pole equals the latitude', () => {
    expect(altitude(0, 90, new Date('2026-10-14T09:30:00Z'), [23.59, 46.77])).toBeCloseTo(46.77, 6);
  });
  it('skyAt lists the Sun altitude and what is up', () => {
    const s = skyAt(new Date('2026-12-16T22:00:00Z'), [23.59, 46.77]);
    expect(s.sunAltitude).toBeLessThan(-18);
    expect(s.moonLit).toBeGreaterThanOrEqual(0);
    expect(s.moonLit).toBeLessThanOrEqual(1);
  });
});

describe('night and day search', () => {
  it('keeps a night moment as it is', () => {
    const d = new Date('2026-10-15T21:00:00Z');
    expect(nightAt(d, [23.59, 46.77])).toEqual({ when: d, shifted: false });
  });
  it('moves a daytime moment to the first astronomical night, the same evening in October', () => {
    const r = nightAt(new Date('2026-10-15T09:00:00Z'), [23.59, 46.77]);
    expect(r.shifted).toBe(true);
    expect(sunAltitude(r.when, [23.59, 46.77])).toBeLessThanOrEqual(-18);
    expect(r.when.getUTCHours()).toBeGreaterThanOrEqual(16);
    expect(r.when.getUTCHours()).toBeLessThanOrEqual(18);
  });
  it('falls back to the darkest moment where the night never gets fully dark', () => {
    const r = nightAt(new Date('2026-06-21T10:00:00Z'), [25.0, 66.5]);
    expect(r.shifted).toBe(true);
    expect(sunAltitude(r.when, [25.0, 66.5])).toBeGreaterThan(-18);
  });
  it('moves a night moment to the next morning with the Sun 20 degrees up', () => {
    const r = dayAt(new Date('2026-10-15T20:00:00Z'), [23.59, 46.38]);
    expect(r.shifted).toBe(true);
    expect(sunAltitude(r.when, [23.59, 46.38])).toBeGreaterThanOrEqual(20);
    expect(r.when.getUTCDate()).toBe(16);
  });
});

describe('stars', () => {
  it('unpacks the packed format and puts each star on the unit sphere', () => {
    const buf = new ArrayBuffer(16), v = new DataView(buf);
    v.setUint16(0, 0, true); v.setInt16(2, 0, true); v.setInt16(4, -1460, true); v.setInt16(6, 0, true);
    v.setUint16(8, Math.round((6 / 24) * 65535), true); v.setInt16(10, Math.round((45 / 90) * 32767), true); v.setInt16(12, 4000, true); v.setInt16(14, 1200, true);
    const c = unpackCatalog(buf);
    expect(c.count).toBe(2);
    expect(c.mag[0]).toBeCloseTo(-1.46, 5);
    expect(c.ra[1]).toBeCloseTo(6, 3);
    expect(c.dec[1]).toBeCloseTo(45, 2);
    expect(c.ci[1]).toBeCloseTo(1.2, 5);
    const p = starPositions(c), [x, y, z] = toUnitSphere([90, 45]);
    [x, y, z].forEach((n, i) => expect(p[3 + i]).toBeCloseTo(n, 3));
  });
  it('rejects a catalog whose length is not a multiple of 8', () => {
    expect(() => unpackCatalog(new ArrayBuffer(9))).toThrow(RangeError);
  });
});
