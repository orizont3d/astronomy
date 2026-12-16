// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// Optional Three.js helpers. `three` is an optional peer dependency: the core entry never imports it.
import type * as ThreeNS from 'three';
import { starPositions, type Catalog } from '../stars.js';

/** The catalog as a BufferGeometry on the unit sphere with `aMag` (magnitude) and `aCi` (color index) attributes
 *  for a star shader. Pass the `three` module you already use. */
export function starGeometry(THREE: typeof ThreeNS, cat: Catalog): ThreeNS.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(starPositions(cat), 3));
  g.setAttribute('aMag', new THREE.BufferAttribute(cat.mag, 1));
  g.setAttribute('aCi', new THREE.BufferAttribute(cat.ci, 1));
  return g;
}
