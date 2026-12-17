import { describe, it, expect } from 'vitest';
import { encodeDesign, decodeDesign } from '../src/share.js';

const full = { style: 'bolts', name: 'Lone Star VBC', est: 'Est. 2009', sport: 'volleyball', primary: '#0B3D91', secondary: '#F5B700', crest: 1 };

describe('share link', () => {
  it('round-trips a full design', () => {
    expect(decodeDesign(encodeDesign(full))).toEqual({ ...full, logo: '' });
  });
  it('round-trips non-ASCII names', () => {
    const d = { ...full, name: 'Águilas Voleibol' };
    expect(decodeDesign(encodeDesign(d)).name).toBe('Águilas Voleibol');
  });
  it('returns null for garbage and empty input', () => {
    expect(decodeDesign('garbage')).toBeNull();
    expect(decodeDesign('')).toBeNull();
  });
  it('produces URL-safe output', () => {
    expect(encodeDesign(full)).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});
