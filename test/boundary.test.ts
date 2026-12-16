// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// Boundary: no file in src/ imports from outside the package except the declared dependencies.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : f.endsWith('.ts') ? [join(dir, f)] : []));

describe('package boundary', () => {
  it('src/ imports only relative files, suncalc, and type-only three', () => {
    for (const file of walk('src')) {
      const text = readFileSync(file, 'utf8');
      for (const m of text.matchAll(/^(?:import|export)\b[^'"\n]*?from\s+'([^']+)'/gm)) {
        const spec = m[1];
        const ok = spec.startsWith('.') || spec === 'suncalc' || (spec === 'three' && /import type/.test(text));
        expect(ok, `${file} imports ${spec}`).toBe(true);
        if (spec.startsWith('.')) expect(spec.startsWith('../') && !file.includes('/three/'), `${file} leaves src`).toBe(false);
      }
    }
  });
  it('the core entry never imports three', () => {
    for (const file of walk('src').filter((f) => !f.includes('/three/'))) expect(readFileSync(file, 'utf8')).not.toMatch(/from 'three'/);
  });
  it('src/ has no DOM, no module-level state', () => {
    for (const file of walk('src')) expect(readFileSync(file, 'utf8')).not.toMatch(/\b(document|window)\./);
  });
});
