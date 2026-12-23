import { describe, it, expect } from 'vitest';
import { samplesFor, attractShots, shotSrc } from '../src/samples.js';

describe('start screen samples are still images', () => {
  it('the kiosk has one image per sample style, no live page', () => {
    const box = document.createElement('div');
    box.innerHTML = attractShots('booth');
    const imgs = [...box.querySelectorAll('img.shot')];
    expect(imgs.map((i) => i.dataset.src)).toEqual(samplesFor().map((s) => `assets/attract/${s.style}.webp?v=5`));
    expect(box.querySelector('.pv, .pv-canvas')).toBeNull();
    expect(imgs[0].classList.contains('on')).toBe(true);
  });
  it('only the showing image and the next one are loaded, so the rest hold no memory', () => {
    const box = document.createElement('div');
    box.innerHTML = attractShots('booth');
    const loaded = [...box.querySelectorAll('img.shot')].map((i) => i.hasAttribute('src'));
    expect(loaded).toEqual([true, true, false, false, false]);
  });
  it('phones show a single phone-width image', () => {
    const box = document.createElement('div');
    box.innerHTML = attractShots('phone');
    expect([...box.querySelectorAll('img.shot')].map((i) => i.getAttribute('src'))).toEqual(['assets/attract/phone.webp?v=5']);
  });
  it('names the first images so the kiosk can load them before showing', () => {
    expect(shotSrc('booth')).toHaveLength(samplesFor().length);
    expect(shotSrc('phone')).toEqual(['assets/attract/phone.webp?v=5']);
  });
});
