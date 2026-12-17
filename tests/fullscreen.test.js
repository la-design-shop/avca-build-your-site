import { describe, it, expect, vi, beforeEach } from 'vitest';
import { armFullscreen } from '../src/fullscreen.js';

function fakeDoc() {
  document.body.innerHTML = '';
  const el = document.documentElement;
  el.requestFullscreen = vi.fn(() => { Object.defineProperty(document, 'fullscreenElement', { value: el, configurable: true }); return Promise.resolve(); });
  document.exitFullscreen = vi.fn(() => { Object.defineProperty(document, 'fullscreenElement', { value: null, configurable: true }); return Promise.resolve(); });
  Object.defineProperty(document, 'fullscreenElement', { value: null, configurable: true });
  Object.defineProperty(document, 'fullscreenEnabled', { value: true, configurable: true });
  return el;
}

describe('booth fullscreen', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  it('goes fullscreen on the first tap in booth mode', () => {
    const el = fakeDoc(); const stop = armFullscreen(document, 'booth');
    document.dispatchEvent(new Event('pointerdown'));
    expect(el.requestFullscreen).toHaveBeenCalledTimes(1);
    stop();
  });
  it('asks again after someone leaves fullscreen', () => {
    const el = fakeDoc(); const stop = armFullscreen(document, 'booth');
    document.dispatchEvent(new Event('pointerdown'));
    Object.defineProperty(document, 'fullscreenElement', { value: null, configurable: true });
    document.dispatchEvent(new Event('pointerdown'));
    expect(el.requestFullscreen).toHaveBeenCalledTimes(2);
    stop();
  });
  it('toggles with the F key', () => {
    const el = fakeDoc(); const stop = armFullscreen(document, 'booth');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'f' }));
    expect(el.requestFullscreen).toHaveBeenCalledTimes(1);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'f' }));
    expect(document.exitFullscreen).toHaveBeenCalledTimes(1);
    stop();
  });
  it('ignores F while typing a club name', () => {
    const el = fakeDoc(); const stop = armFullscreen(document, 'booth');
    const input = document.createElement('input'); document.body.append(input);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true }));
    expect(el.requestFullscreen).not.toHaveBeenCalled();
    stop();
  });
  it('hides the pointer after 3 seconds without movement', () => {
    fakeDoc(); const stop = armFullscreen(document, 'booth');
    document.dispatchEvent(new Event('pointermove'));
    expect(document.body.classList.contains('hide-cursor')).toBe(false);
    vi.advanceTimersByTime(3100);
    expect(document.body.classList.contains('hide-cursor')).toBe(true);
    document.dispatchEvent(new Event('pointermove'));
    expect(document.body.classList.contains('hide-cursor')).toBe(false);
    stop();
  });
  it('does nothing on phones', () => {
    const el = fakeDoc(); const stop = armFullscreen(document, 'phone');
    document.dispatchEvent(new Event('pointerdown'));
    expect(el.requestFullscreen).not.toHaveBeenCalled();
    stop();
  });
});
