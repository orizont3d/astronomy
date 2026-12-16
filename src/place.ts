// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// A place, as MapLibre and GeoJSON (RFC 7946) give it: longitude first. Never two loose numbers, so the order
// cannot be mixed up silently.

/**
 * A place: `[lng, lat]` in degrees, longitude first as in GeoJSON (RFC 7946), or an object with `lng` (or `lon`) and
 * `lat`. The same shapes as MapLibre's `LngLatLike`, so a map's `getCenter()` or a `LngLat` can be passed as it is.
 */
export type LngLatLike = readonly [number, number] | { readonly lng: number; readonly lat: number } | { readonly lon: number; readonly lat: number };

/**
 * `[lng, lat]` of a place. Throws a TypeError for what is not a place (two loose numbers, a short pair, a missing or
 * non-finite number) and a RangeError for a latitude outside -90..90, most often a [lat, lng] pair given the other way
 * round. Any finite longitude is kept, as MapLibre keeps it.
 */
export function lngLatOf(where: LngLatLike): [number, number] {
  const w = where as unknown;
  let lng: unknown, lat: unknown;
  if (Array.isArray(w)) { if (w.length === 2) [lng, lat] = w; }
  else if (w !== null && typeof w === 'object') { const o = w as Record<string, unknown>; lng = 'lng' in o ? o.lng : o.lon; lat = o.lat; }
  if (typeof lng !== 'number' || typeof lat !== 'number' || !Number.isFinite(lng) || !Number.isFinite(lat)) {
    throw new TypeError(`astronomy: a place is [lng, lat] or { lng, lat } (longitude first, as in MapLibre and GeoJSON), got ${show(where)}`);
  }
  if (lat < -90 || lat > 90) {
    throw new RangeError(`astronomy: latitude must be in -90..90, got ${lat}; a place is [lng, lat], longitude first (a [lat, lng] pair is the other way round)`);
  }
  return [lng, lat];
}

const show = (v: unknown): string => { try { return JSON.stringify(v) ?? String(v); } catch { return String(v); } };
