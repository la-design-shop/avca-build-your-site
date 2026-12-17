import { describe, it, expect } from 'vitest';
import { clampScroll } from '../src/preview.js';

describe('preview scrolling', () => {
  it('moves the page up as you scroll down', () => {
    expect(clampScroll(0, 120, 600, 3000)).toBe(-120);
  });
  it('stops at the top and at the bottom of the page', () => {
    expect(clampScroll(0, -50, 600, 3000)).toBe(0);
    expect(clampScroll(-2350, 400, 600, 3000)).toBe(-2400);
  });
  it('stays put when the page is shorter than the window', () => {
    expect(clampScroll(0, 200, 600, 400)).toBe(0);
  });
});
