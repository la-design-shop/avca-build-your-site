import { describe, it, expect, beforeEach, afterEach } from 'vitest';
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

import { vi } from 'vitest';
import { mountPreview } from '../src/preview.js';
import { DEFAULT_DESIGN } from '../src/state.js';

describe('preview memory', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    globalThis.ResizeObserver = class { observe() {} disconnect() {} };
    globalThis.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    document.body.innerHTML = '<div id="h"></div>';
  });
  afterEach(() => vi.useRealTimers());
  const rebuilds = (pv, fn) => {
    const mo = new MutationObserver(() => {});
    mo.observe(pv.canvas, { childList: true });
    fn();
    return mo.takeRecords().filter((r) => r.addedNodes.length).length;
  };
  it('clear() drops the rendered page and a later render builds it again', () => {
    const pv = mountPreview(document.getElementById('h'));
    pv.render({ ...DEFAULT_DESIGN, name: 'Riverview VBC' }, { device: 'phone', zone: 'page' });
    vi.advanceTimersByTime(500);
    expect(pv.canvas.childElementCount).toBeGreaterThan(0);
    pv.clear();
    expect(pv.canvas.childElementCount).toBe(0);
    pv.render({ ...DEFAULT_DESIGN, name: 'Riverview VBC' }, { device: 'phone', zone: 'page' });
    vi.advanceTimersByTime(500);
    expect(pv.canvas.childElementCount).toBeGreaterThan(0);
  });
  it('typing a name rebuilds at most about every 300 ms, not once per letter', () => {
    const pv = mountPreview(document.getElementById('h'));
    pv.render({ ...DEFAULT_DESIGN, name: '' }, { device: 'phone', zone: 'hero' });
    vi.advanceTimersByTime(500);
    const n = rebuilds(pv, () => {
      'Riverview Volleyball Club'.split('').forEach((_, i, a) => {
        pv.render({ ...DEFAULT_DESIGN, name: a.slice(0, i + 1).join('') }, { zone: 'hero' });
        vi.advanceTimersByTime(40);
      });
      vi.advanceTimersByTime(500);
    });
    expect(n).toBeLessThanOrEqual(5); // 25 letters over 1 s
    expect(pv.canvas.textContent).toContain('Riverview Volleyball Club');
  });
});
