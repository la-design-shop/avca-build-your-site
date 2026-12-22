import { describe, it, expect } from 'vitest';
import { DEFAULT_DESIGN, STYLES, SPORTS, normalizeDesign } from '../src/state.js';

describe('starting point', () => {
  it('starts every visitor on the Classic style', () => {
    expect(DEFAULT_DESIGN.style).toBe('fountain');
    expect(STYLES[0]).toBe('fountain');
  });
});

describe('normalizeDesign', () => {
  it('falls back to defaults for unknown style and bad colors', () => {
    const d = normalizeDesign({ style: 'x', primary: 'red' });
    expect(d.style).toBe(DEFAULT_DESIGN.style);
    expect(d.primary).toBe(DEFAULT_DESIGN.primary);
  });
  it('trims name to 48 and est to 24 characters', () => {
    const d = normalizeDesign({ name: 'A'.repeat(60), est: 'B'.repeat(30) });
    expect(d.name).toHaveLength(48);
    expect(d.est).toHaveLength(24);
  });
  it('keeps valid values', () => {
    const d = normalizeDesign({ style: 'tnba', sport: 'curling', primary: '#112233', crest: 2 });
    expect(d).toMatchObject({ style: 'tnba', sport: 'volleyball', primary: '#112233', crest: 2 });
  });
  it('exposes five styles and the six sports', () => {
    expect(STYLES).toEqual(['fountain', 'nevada', 'bolts', 'tph', 'tnba']);
    expect(SPORTS).toEqual(['volleyball', 'baseball', 'basketball', 'soccer', 'lacrosse', 'hockey']);
  });
});

describe('starting colors', () => {
  it('match a palette so the colors step opens with one picked', async () => {
    const { PALETTES } = await import('../src/color.js');
    expect(PALETTES.some((p) => p.primary === DEFAULT_DESIGN.primary && p.secondary === DEFAULT_DESIGN.secondary)).toBe(true);
  });
});
