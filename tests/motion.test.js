import { describe, it, expect, vi, afterEach } from 'vitest';
import { startAmbient, animateIn } from '../src/motion.js';

const mount = (html) => { const el = document.createElement('div'); el.innerHTML = html; document.body.appendChild(el); return el; };
afterEach(() => { document.body.innerHTML = ''; vi.useRealTimers(); });

describe('motion', () => {
  it('slideshow cycles its slides and stop() halts it', () => {
    vi.useFakeTimers();
    const el = mount('<div data-anim="slideshow"><i class="on"></i><i></i><i></i></div>');
    const stop = startAmbient(el);
    const slides = el.querySelectorAll('[data-anim="slideshow"] > i');
    vi.advanceTimersByTime(5100);
    expect(slides[1].classList.contains('on')).toBe(true);
    expect(slides[0].classList.contains('on')).toBe(false);
    stop();
    vi.advanceTimersByTime(20000);
    expect(slides[1].classList.contains('on')).toBe(true);
  });
  it('carousel advances its track and wraps', () => {
    vi.useFakeTimers();
    const el = mount('<div data-anim="carousel" data-per="1"><div class="trk"><a></a><a></a></div><nav><b class="on"></b><b></b></nav></div>');
    startAmbient(el);
    const c = el.querySelector('[data-anim="carousel"]');
    vi.advanceTimersByTime(4100);
    expect(c.dataset.i).toBe('1');
    vi.advanceTimersByTime(4100);
    expect(c.dataset.i).toBe('0');
  });
  it('new entrance types get the in-state class', () => {
    const el = mount('<p data-anim="fade"></p><p data-anim="left"></p><p data-anim="zoom"></p><p data-anim="draw"></p>');
    globalThis.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe(t) { this.cb([{ isIntersecting: true, target: t }]); } unobserve() {} disconnect() {} };
    animateIn(el);
    expect([...el.querySelectorAll('[data-anim]')].every((p) => p.classList.contains('is-in'))).toBe(true);
  });
});
