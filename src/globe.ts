// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// Globe space, MapLibre's convention: the planet is a unit sphere, x = sin(lng) cos(lat), y = sin(lat),
// z = cos(lng) cos(lat). Pure functions; no Three.js here.
import { lngLatOf, type LngLatLike } from './place.js';
import { equatorial } from './planets.js';

const RAD = Math.PI / 180;
/** Days since J2000.0. */
const daysJ2000 = (date: Date) => date.getTime() / 86400000 - 10957.5;

/** Unit vector of a place in degrees (`[lng, lat]` or `{ lng, lat }`; on the sky sphere, [RA in degrees, Dec]). */
export function toUnitSphere(where: LngLatLike): [number, number, number] {
  const [lng, lat] = lngLatOf(where);
  const l = lng * RAD, p = lat * RAD;
  return [Math.sin(l) * Math.cos(p), Math.sin(p), Math.cos(l) * Math.cos(p)];
}

/** Greenwich mean sidereal time, degrees: how far the sky has turned over Greenwich. */
export function gmst(date: Date): number {
  return (((280.46061837 + 360.98564736629 * daysJ2000(date)) % 360) + 360) % 360;
}

/** The longitude and latitude of the point that has a star of right ascension (hours) and declination (degrees) at the zenith. */
export function skyToEarth(raHours: number, decDeg: number, date: Date): { lng: number; lat: number } {
  const lng = ((raHours * 15 - gmst(date) + 540) % 360) - 180;
  return { lng, lat: decDeg };
}

/** Where the Sun is overhead at an instant (degrees): its geocentric position (planets.ts) placed over the Earth by
 *  sidereal time, so the equation of time and the true declination are in. */
export function subsolarPoint(date: Date): { lng: number; lat: number } {
  const sun = equatorial('sun', date);
  return skyToEarth(sun.ra, sun.dec, date);
}

/** The camera's position in globe space, from the inverse of the matrix that projects the unit sphere to clip space:
 *  two rays through the view volume meet at the eye. Works whatever the near / far planes or the depth convention.
 *  `inverse` is column-major (16 numbers). */
export function cameraFromMatrix(inverse: ArrayLike<number>): [number, number, number] {
  const un = (x: number, y: number, z: number): [number, number, number] => {
    const e = inverse;
    const X = e[0] * x + e[4] * y + e[8] * z + e[12];
    const Y = e[1] * x + e[5] * y + e[9] * z + e[13];
    const Z = e[2] * x + e[6] * y + e[10] * z + e[14];
    const W = e[3] * x + e[7] * y + e[11] * z + e[15];
    return [X / W, Y / W, Z / W];
  };
  const a0 = un(0, 0, -0.5), a1 = un(0, 0, 0.5);
  const b0 = un(0.8, 0.8, -0.5), b1 = un(0.8, 0.8, 0.5);
  const sub = (p: number[], q: number[]) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const dot = (p: number[], q: number[]) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const u = sub(a1, a0), v = sub(b1, b0), w = sub(a0, b0);
  const A = dot(u, u), B = dot(u, v), C = dot(v, v), D = dot(u, w), E = dot(v, w);
  const den = A * C - B * B;
  const s = Math.abs(den) < 1e-18 ? 0 : (B * E - C * D) / den;
  const t = Math.abs(den) < 1e-18 ? 0 : (A * E - B * D) / den;
  const p = [a0[0] + s * u[0], a0[1] + s * u[1], a0[2] + s * u[2]];
  const q = [b0[0] + t * v[0], b0[1] + t * v[1], b0[2] + t * v[2]];
  return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
}
