# Third-party material

## Dependency

- **suncalc** 2.x, BSD-2-Clause, Copyright (c) 2026 Volodymyr Agafonkin. Used for the Sun's and Moon's positions and the sun times (`src/sun.ts`, `src/sun-path.ts`, `src/eclipse.ts`). Installed as a normal dependency, not copied.

## Formulas and constants written in this package

- **NOAA Solar Calculator formulas** (NOAA Global Monitoring Laboratory, "Solar Calculation Details", spreadsheet formulas for solar noon, declination, equation of time, sunrise and sunset). US government work, public. Rewritten in TypeScript in `src/noaa.ts`.
- **Keplerian elements of the planets and their rates** from E. M. Standish, "Approximate Positions of the Planets" (NASA / JPL Solar System Dynamics, table 1, valid 1800 to 2050). Numeric constants in `src/planets.ts`, with attribution. The table is published without an explicit license statement; the numbers are scientific data and are credited here. Accuracy: a few arcminutes inside the table's range.
- **Low-precision Moon series** (mean longitude, anomaly and node terms, after J. Meeus, "Astronomical Algorithms", the same truncated series suncalc uses) in `src/moon.ts`. Only the numeric series is used, not text or code from the book.
- **Greenwich mean sidereal time** polynomial (IAU 1982 / Astronomical Almanac), in `src/globe.ts`.

## Data left out

- **No star catalog ships with this package.** HYG (CC BY-SA 4.0) is share-alike and not compatible with a plain MIT package; Yale BSC and Hipparcos are left out too. `unpackCatalog` reads a packed file you supply: check the license of the catalog you pack.
- **No time zone boundary data.** Zone offsets come from the IANA database built into the JavaScript runtime (`Intl`). Finding the zone name of a coordinate would need boundary data (for example timezone-boundary-builder, ODbL) and is out of scope.
