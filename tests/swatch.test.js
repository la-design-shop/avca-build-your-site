import { describe, it, expect } from 'vitest';
import { paletteSwatch } from '../src/swatch.js';

const p = { id: 'cardinal-gold', label: 'Cardinal & Gold', primary: '#990000', secondary: '#FFC72C' };

describe('palette swatch', () => {
  it('paints both colors on the button itself, so no layout quirk can hide them', () => {
    const box = document.createElement('div');
    box.innerHTML = paletteSwatch(p, { primary: '#111111', secondary: '#222222' });
    const b = box.querySelector('button');
    expect(b.getAttribute('style')).toContain('linear-gradient');
    expect(b.getAttribute('style')).toContain('#990000');
    expect(b.getAttribute('style')).toContain('#FFC72C');
    expect(b.children.length).toBe(0);
  });
  it('marks the current pair as picked', () => {
    const box = document.createElement('div');
    box.innerHTML = paletteSwatch(p, { primary: '#990000', secondary: '#FFC72C' });
    expect(box.querySelector('button').getAttribute('aria-pressed')).toBe('true');
  });
});

import { styleCard } from '../src/swatch.js';
describe('style card', () => {
  it('shows a still thumbnail instead of a live homepage (iPhone Safari ran out of memory on five live pages)', () => {
    const box = document.createElement('div');
    box.innerHTML = styleCard('nevada', { style: 'nevada' }, { label: 'Showcase', blurb: 'Bright' });
    const img = box.querySelector('.thumb img');
    expect(img.getAttribute('src')).toBe('assets/thumbs/nevada.webp?v=4');
    expect(box.querySelector('.pv, .pv-canvas')).toBeNull();
    expect(box.querySelector('button').getAttribute('aria-pressed')).toBe('true');
  });
});
