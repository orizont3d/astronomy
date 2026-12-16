# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-25

First public release, extracted from the Orizont engine (https://github.com/orizont3d/orizont).

### Added

- Sun position, sun times with civil, nautical and astronomical twilight, day length and noon shadow (NOAA formulas), the Sun's path as dome vectors.
- Local time of a place from IANA zone data through `Intl`.
- Seasons, Moon phase, solar eclipses from a place, planet positions from JPL approximate elements.
- Globe math: unit sphere vectors, subsolar point, sidereal time, camera from a projection matrix.
- Star catalog unpacking (no catalog included) and an optional `@orizont3d/astronomy/three` subpath.

[0.1.0]: https://github.com/orizont3d/astronomy/releases/tag/v0.1.0
