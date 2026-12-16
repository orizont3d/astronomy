# @orizont3d/astronomy

Astronomy for maps: where the Sun is, when the day starts and ends, the Moon, eclipses, planets and the math to put them on a globe, as plain TypeScript with no DOM, no MapLibre and no Three.js in the core.

Part of the Orizont family, the open engine behind MapTheClouds Map Stories, by MapTheClouds. Extracted from the Orizont engine (https://github.com/orizont3d/orizont).

## Install

```sh
npm install @orizont3d/astronomy
```

Node 20 or newer, or any modern browser (time zones use `Intl`).

## Example (Node)

```js
import { sunPosition, sunTimes, sunDay, moonPhase, eclipseOfDay, subsolarPoint, placeTime } from '@orizont3d/astronomy';

const cluj = { lng: 23.59, lat: 46.77 }, tz = 'Europe/Bucharest'; // or [23.59, 46.77]: longitude first, as in MapLibre
const noon = placeTime('2026-06-21T13:00', tz);            // local wall clock to an instant
console.log(sunPosition(noon, cluj));                       // { altitude: ~66, azimuth: ~164 } (13:00 local, near solar noon)

const t = sunTimes('2026-06-21', cluj, tz);                 // Dates; null where the Sun does not reach
console.log(t.sunrise, t.sunset, t.civilDusk, t.astronomicalDusk);
console.log(sunDay('2026-06-21', cluj, tz));                // minutes since local midnight, noon shadow
console.log(moonPhase(new Date()).name);
console.log(eclipseOfDay(new Date(Date.UTC(2027, 7, 2)), cluj)); // partial eclipse over Cluj
console.log(sunPosition(noon, map.getCenter()));            // a MapLibre LngLat works as it is
console.log(subsolarPoint(new Date()));                     // { lng, lat }
```

## API

All angles are in degrees, longitude east positive, azimuth clockwise from north. Dates are UTC instants unless a function takes a local `'YYYY-MM-DD'` string and a time zone.

A place is always one argument, `where`, a `LngLatLike` as in MapLibre: `[lng, lat]` (longitude first, the GeoJSON order of RFC 7946) or `{ lng, lat }` (also `{ lon, lat }`, and a MapLibre `LngLat` or `map.getCenter()` as they are). The time comes first, then the place. A latitude outside -90..90 is a `RangeError`, which catches most pairs given the other way round; what is not a place is a `TypeError`. `lngLatOf(where)` gives `[lng, lat]` with the same checks.

Coming from suncalc or astronomy-engine: they take the latitude first, as two numbers (`getPosition(date, lat, lng)`, `new Observer(lat, lng, height)`). Here `sunPosition(date, [lng, lat])` takes one place, longitude first, so `getPosition(date, 46.77, 23.59)` becomes `sunPosition(date, [23.59, 46.77])`. Azimuths are clockwise from north, 0..360, and altitudes in degrees, as in suncalc 2.

- Sun: `sunPosition(instant, where)`, `sunTimes(date, where, tz)` (sunrise, sunset, solar noon, civil / nautical / astronomical dawn and dusk, golden hours, `polar`), `nearestSunEvent(instant, where, tz)`, `lightStops(date, where, tz)`, `sunPath(day, where, step?)` (dome vectors), `solsticeDays`.
- Day: `sunDay(date, where, tz, shadowHeight?)`, `sunDaySolar(date, where, shadowHeight?)` (local mean solar time when no zone is known), `polarAt(date, where)`, plus the NOAA formulas `almanac(date, where, tz)`, `noonElevation(date, where, tz)`, `sunAt`.
- Places: `lngLatOf(where)`, the type `LngLatLike`.
- Local time: `placeTime`, `wallClock`, `localIso`, `placeSeconds`, `clockLabel`, `utcToLocalIso`, `zoneHours`.
- Seasons: `dayOfYear`, `dateOfDay`, `withDay`, `seasonTicks`, `seasonOf(date, where)`.
- Moon: `moonPhase`, `moonLit`, `moonEquatorial`, `PHASE_NAMES`.
- Eclipses: `eclipseAt(instant, where)`, `eclipseOfDay(day, where)`, `nextEclipse(from, where, days?)`, `obscuration`, `sunRadius`.
- Planets: `heliocentric`, `equatorial(id | 'sun', date)`, `separation`, `PLANETS`.
- Sky: `altitude(raHours, decDeg, date, where)`, `sunAltitude(date, where)`, `skyAt(date, where)`, `nightAt(date, where, limit?)`, `dayAt(date, where, minAlt?)`.
- Globe: `toUnitSphere(where)`, `subsolarPoint`, `gmst`, `skyToEarth`, `cameraFromMatrix`.
- Stars: `unpackCatalog`, `starPositions` (no catalog included).
- Optional: `@orizont3d/astronomy/three` exports `starGeometry(THREE, catalog)`. `three` (and `@types/three` for TypeScript) are optional peer dependencies.

A value that does not exist is `null` (a sunrise in a polar day), never `0`. Wrong input throws at once, with a message that starts with `astronomy:`: a `TypeError` for the wrong kind (not a place), a `RangeError` for a value not allowed (a step of 0, a latitude of 120).

## Accuracy and limits

Verified against published values (tolerances are in the tests): NOAA sunrise and sunset to 3 seconds; solar noon altitude at the equinox and both solstices to 0.3 degrees; the 21 Aug 2017 total eclipse at Carbondale and the 8 Apr 2024 eclipse at Dallas to 6 minutes at maximum; the 2 Aug 2027 partial eclipse over Cluj to 6 minutes; Moon phase at known new and full Moons.

- Planet positions use JPL's approximate elements (1800 to 2050), a few arcminutes: a sky view, not an ephemeris.
- The Moon is a low-precision series (suncalc). Eclipse times are good to minutes and the totality path edge is not resolved.
- Eclipses are the ones the formulas find from a given place, not a catalog of all eclipses.
- No star catalog is included because of licensing; see THIRD_PARTY.md.
- A time zone must be given by IANA name. Finding the zone of a coordinate needs boundary data and is not included.
- Seasons use fixed, approximate dates for the equinoxes and solstices.

## Accessibility

There is no UI here. When you show these values, give the time as text next to any graphic (for example "sunset 17:04") so the information does not live only in a picture.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the setup, the checks a change must pass and the sign-off. Please follow the [code of conduct](CODE_OF_CONDUCT.md), and report security issues privately as in [SECURITY.md](SECURITY.md).

## License

MIT. See LICENSE and THIRD_PARTY.md (suncalc is BSD-2-Clause).
