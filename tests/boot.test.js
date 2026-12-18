import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { preloadImages, revealWhenReady } from '../src/boot.js';

describe('preloadImages', () => {
  let made;
  beforeEach(() => {
    made = [];
    vi.useFakeTimers();
    globalThis.Image = class { constructor() { made.push(this); } decode() { return this._p || (this._p = new Promise((r) => { this._r = r; })); } };
  });
  afterEach(() => vi.useRealTimers());
  it('decodes every image once and resolves when all are ready', async () => {
    const done = vi.fn();
    preloadImages(['a.webp', 'b.webp', 'a.webp']).then(done);
    expect(made.map((i) => i.src)).toEqual(['a.webp', 'b.webp']);
    made.forEach((i) => { i.decode(); i._r(); });
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toHaveBeenCalled();
  });
  it('never holds the page longer than the time limit', async () => {
    const done = vi.fn();
    preloadImages(['slow.webp'], 1500).then(done);
    await vi.advanceTimersByTimeAsync(1499);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2);
    expect(done).toHaveBeenCalled();
  });
});

describe('revealWhenReady', () => {
  beforeEach(() => { vi.useFakeTimers(); document.documentElement.className = 'booting'; });
  afterEach(() => vi.useRealTimers());
  it('keeps the page hidden until everything it waits on is ready', async () => {
    let finish; const gate = new Promise((r) => { finish = r; });
    revealWhenReady([gate], 3000);
    await vi.advanceTimersByTimeAsync(100);
    expect(document.documentElement.classList.contains('booting')).toBe(true);
    finish();
    await vi.advanceTimersByTimeAsync(0);
    expect(document.documentElement.classList.contains('booting')).toBe(false);
  });
  it('shows the page anyway after the time limit', async () => {
    revealWhenReady([new Promise(() => {})], 3000);
    await vi.advanceTimersByTimeAsync(3001);
    expect(document.documentElement.classList.contains('booting')).toBe(false);
  });
});
