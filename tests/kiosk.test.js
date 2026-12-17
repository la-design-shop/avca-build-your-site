import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { startIdleReset } from '../src/kiosk.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const fakeFlow = (step = 'name') => ({ step, reset: vi.fn() });

describe('idle reset', () => {
  it('resets after 60s with no input', () => {
    const f = fakeFlow(); startIdleReset(f, 60000, document);
    vi.advanceTimersByTime(60001);
    expect(f.reset).toHaveBeenCalledTimes(1);
  });
  it('any input restarts the clock', () => {
    const f = fakeFlow(); startIdleReset(f, 60000, document);
    vi.advanceTimersByTime(59000);
    document.dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(59000);
    expect(f.reset).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2000);
    expect(f.reset).toHaveBeenCalledTimes(1);
  });
  it('leaves the attract screen alone', () => {
    const f = fakeFlow('attract'); startIdleReset(f, 60000, document);
    vi.advanceTimersByTime(120000);
    expect(f.reset).not.toHaveBeenCalled();
  });
  it('gives the reveal a longer window so a full page can play', () => {
    const f = fakeFlow('reveal'); startIdleReset(f, 60000, document, { reveal: 180000 });
    vi.advanceTimersByTime(120000);
    expect(f.reset).not.toHaveBeenCalled();
    vi.advanceTimersByTime(61000);
    expect(f.reset).toHaveBeenCalledTimes(1);
  });
  it('stop() cancels the timer', () => {
    const f = fakeFlow(); const stop = startIdleReset(f, 60000, document);
    stop(); vi.advanceTimersByTime(120000);
    expect(f.reset).not.toHaveBeenCalled();
  });
});
