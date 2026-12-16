import { describe, it, expect } from 'vitest';
import { crestSVG, initials } from '../src/crest.js';

const d = { name: 'Lone Star VBC', sport: 'volleyball', primary: '#0B3D91', secondary: '#F5B700' };

describe('crest', () => {
  it('initials are at most 3 letters and skip filler words', () => {
    expect(initials('Southern California Volleyball Club Elite').length).toBeLessThanOrEqual(3);
    expect(initials('The Club of Austin')).toBe('A');
    expect(initials('')).toBe('');
  });
  it('renders all three variants as svg', () => {
    for (const v of [0, 1, 2]) expect(crestSVG(d, v).startsWith('<svg')).toBe(true);
  });
  it('never emits markup from the name', () => {
    const svg = crestSVG({ ...d, name: '<img onerror=x>' }, 0);
    expect(svg).not.toContain('<img');
  });
});
