import { describe, it, expect } from 'vitest';
import { SAMPLES, attractShots, shotSrc } from '../src/samples.js';

describe('start screen samples are still images', () => {
  it('the kiosk cycles one image per sample style, no live page', () => {
    const box = document.createElement('div');
    box.innerHTML = attractShots('booth');
    const imgs = [...box.querySelectorAll('img.shot')];
    expect(imgs.map((i) => i.getAttribute('src'))).toEqual(SAMPLES.map((s) => `assets/attract/${s.style}.webp?v=2`));
    expect(box.querySelector('.pv, .pv-canvas')).toBeNull();
    expect(imgs[0].classList.contains('on')).toBe(true);
  });
  it('phones show a single phone-width image', () => {
    const box = document.createElement('div');
    box.innerHTML = attractShots('phone');
    expect([...box.querySelectorAll('img.shot')].map((i) => i.getAttribute('src'))).toEqual(['assets/attract/phone.webp?v=2']);
  });
  it('names every image so the kiosk can preload them', () => {
    expect(shotSrc('booth')).toHaveLength(SAMPLES.length);
    expect(shotSrc('phone')).toEqual(['assets/attract/phone.webp?v=2']);
  });
});
