// SPDX-FileCopyrightText: 2026 Alexa Cristina (MapTheClouds)
// SPDX-License-Identifier: MIT
// Errors look the same in every tool: a TypeError for the wrong kind, a RangeError for a value not allowed, the package first.
import { describe, expect, it } from 'vitest';
import { sunPath, unpackCatalog } from '../src/index.js';

describe('errors', () => {
  it('a value not allowed is a RangeError that names the package', () => {
    expect(() => sunPath(new Date(), [23.6, 46.77], 0)).toThrow(RangeError);
    expect(() => sunPath(new Date(), [23.6, 46.77], 0)).toThrow(/^astronomy: /);
    expect(() => unpackCatalog(new ArrayBuffer(7))).toThrow(/^astronomy: /);
  });
});
