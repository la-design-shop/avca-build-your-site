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

import { wireInteractions, LEAVE_MESSAGE } from '../src/motion.js';

describe('interactions on example sites', () => {
  const click = (el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  it('shows the stay-here message for links and buttons that would leave the page', () => {
    const el = mount('<div class="site"><a class="btn">Register</a><button>Join</button><a><span>Nested</span></a></div>');
    const seen = [];
    wireInteractions(el, (msg) => seen.push(msg));
    el.querySelectorAll('a, button').forEach(click);
    click(el.querySelector('span'));
    expect(seen).toHaveLength(4);
    expect(seen[0]).toBe(LEAVE_MESSAGE);
  });
  it('blocks navigation so the visitor stays on the example', () => {
    const el = mount('<a href="https://example.com/x">Go</a>');
    wireInteractions(el, () => {});
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    el.querySelector('a').dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
  });
  it('lets carousel dots and slideshow arrows work instead of showing the message', () => {
    vi.useFakeTimers();
    const el = mount('<div data-anim="carousel" data-per="1"><div class="trk"><a></a><a></a><a></a></div><nav><b class="on"></b><b></b><b></b></nav></div>'
      + '<div class="ph"><div data-anim="slideshow"><i class="on"></i><i></i></div><b data-go="next">next</b><b data-go="prev">prev</b><span data-show="1">thumb</span></div>');
    startAmbient(el);
    const seen = [];
    wireInteractions(el, (m) => seen.push(m));
    click(el.querySelectorAll('nav > b')[2]);
    expect(el.querySelector('[data-anim="carousel"]').dataset.i).toBe('2');
    const slides = el.querySelectorAll('[data-anim="slideshow"] > i');
    click(el.querySelector('[data-go="next"]'));
    expect(slides[1].classList.contains('on')).toBe(true);
    click(el.querySelector('[data-go="prev"]'));
    expect(slides[0].classList.contains('on')).toBe(true);
    click(el.querySelector('[data-show="1"]'));
    expect(slides[1].classList.contains('on')).toBe(true);
    expect(seen).toHaveLength(0);
  });
  it('keeps the message short and upbeat', () => {
    expect(LEAVE_MESSAGE.length).toBeLessThan(90);
    expect(LEAVE_MESSAGE).not.toMatch(/—|error|sorry|can't|cannot/i);
  });
});
