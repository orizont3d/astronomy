// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { starGeometry } from '../src/three/index.js';
import { toUnitSphere } from '../src/index.js';

describe('starGeometry (optional three subpath)', () => {
  it('puts each star on the unit sphere with its magnitude and color', () => {
    const cat = { ra: Float32Array.of(0, 6), dec: Float32Array.of(0, 45), mag: Float32Array.of(-1.46, 4), ci: Float32Array.of(0, 1.2), count: 2 };
    const g = starGeometry(THREE, cat);
    const p = g.getAttribute('position');
    const [x, y, z] = toUnitSphere([90, 45]);
    expect([p.getX(1), p.getY(1), p.getZ(1)].map((v) => v.toFixed(5))).toEqual([x, y, z].map((v) => v.toFixed(5)));
    expect(g.getAttribute('aMag').getX(0)).toBeCloseTo(-1.46, 5);
    expect(g.getAttribute('aCi').getX(1)).toBeCloseTo(1.2, 5);
  });
});
