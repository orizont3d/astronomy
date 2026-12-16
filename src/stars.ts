// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// A star catalog as typed arrays, and its unit vectors. No catalog ships with this package (see THIRD_PARTY.md):
// bring your own, in the packed format below, or fill the arrays yourself.
import { toUnitSphere } from './globe.js';

/** RA in hours, Dec in degrees, magnitude and B-V color index, one entry per star. */
export interface Catalog {
  /** Right ascension, hours, 0..24. */
  ra: Float32Array;
  /** Declination, degrees, -90..90. */
  dec: Float32Array;
  /** Magnitude (smaller is brighter). */
  mag: Float32Array;
  /** B-V color index. */
  ci: Float32Array;
  /** The number of stars; every array holds this many. */
  count: number;
}

/** Unpacks the packed format: 8 bytes per star, little-endian: uint16 RA (0..65535 = 0..24 h), int16 Dec
 *  (-32767..32767 = -90..90 degrees), int16 magnitude x 1000, int16 color index x 1000. A length that is not a
 *  multiple of 8 is an error, not a truncation. */
export function unpackCatalog(buffer: ArrayBuffer): Catalog {
  if (buffer.byteLength % 8 !== 0) throw new RangeError(`astronomy: unpackCatalog: the catalog length must be a multiple of 8 bytes, got ${buffer.byteLength}`);
  const view = new DataView(buffer);
  const n = buffer.byteLength / 8;
  const c: Catalog = { ra: new Float32Array(n), dec: new Float32Array(n), mag: new Float32Array(n), ci: new Float32Array(n), count: n };
  for (let i = 0; i < n; i++) {
    c.ra[i] = (view.getUint16(i * 8, true) / 65535) * 24;
    c.dec[i] = (view.getInt16(i * 8 + 2, true) / 32767) * 90;
    c.mag[i] = view.getInt16(i * 8 + 4, true) / 1000;
    c.ci[i] = view.getInt16(i * 8 + 6, true) / 1000;
  }
  return c;
}

/** The catalog as xyz triples on the unit sphere (the sky at GMST 0, globe space). */
export function starPositions(cat: Catalog): Float32Array {
  const pos = new Float32Array(cat.count * 3);
  for (let i = 0; i < cat.count; i++) pos.set(toUnitSphere([cat.ra[i] * 15, cat.dec[i]]), i * 3);
  return pos;
}
