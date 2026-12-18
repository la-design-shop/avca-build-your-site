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

import { startKioskHealth } from '../src/kiosk.js';
describe('kiosk health', () => {
  const setup = (step = 'colors') => {
    const flow = { step, reset: vi.fn() };
    const reload = vi.fn();
    const stop = startKioskHealth(flow, { target: window, reload, canReach: () => Promise.resolve(true), maxAgeMs: 60 * 60000, quietMs: 60000 });
    return { flow, reload, stop };
  };
  it('sends the kiosk back to the start screen after an uncaught error', () => {
    const { flow, stop } = setup('colors');
    window.dispatchEvent(new ErrorEvent('error', { message: 'boom' }));
    expect(flow.reset).toHaveBeenCalledTimes(1);
    stop();
  });
  it('reloads the page if errors keep coming', async () => {
    const { reload, stop } = setup('colors');
    for (let i = 0; i < 4; i++) window.dispatchEvent(new ErrorEvent('error', { message: 'boom' }));
    await vi.advanceTimersByTimeAsync(0);
    expect(reload).toHaveBeenCalledTimes(1);
    stop();
  });
  it('refreshes itself after an hour, but only while idle on the start screen', async () => {
    const { flow, reload, stop } = setup('attract');
    await vi.advanceTimersByTimeAsync(59 * 60000);
    expect(reload).not.toHaveBeenCalled();
    flow.step = 'name';
    await vi.advanceTimersByTimeAsync(5 * 60000);
    expect(reload).not.toHaveBeenCalled();
    flow.step = 'attract';
    await vi.advanceTimersByTimeAsync(2 * 60000);
    expect(reload).toHaveBeenCalledTimes(1);
    stop();
  });
  it('waits for a quiet minute before refreshing', async () => {
    const { reload, stop } = setup('attract');
    await vi.advanceTimersByTimeAsync(60 * 60000 - 1000);
    window.dispatchEvent(new Event('pointerdown'));
    await vi.advanceTimersByTimeAsync(30000);
    expect(reload).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(60000);
    expect(reload).toHaveBeenCalledTimes(1);
    stop();
  });
});

describe('kiosk clean slate per visitor', () => {
  const setup = (step, reachable = () => Promise.resolve(true)) => {
    const flow = { step, reset: vi.fn() };
    const reload = vi.fn();
    const stop = startKioskHealth(flow, { target: window, reload, canReach: reachable, maxAgeMs: 60 * 60000, quietMs: 60000, sessionQuietMs: 20000 });
    return { flow, reload, stop };
  };
  it('reloads once a visitor is done and the start screen has been quiet a moment', async () => {
    const { flow, reload, stop } = setup('attract');
    flow.step = 'colors';
    await vi.advanceTimersByTimeAsync(10000);
    flow.step = 'attract';
    await vi.advanceTimersByTimeAsync(10000);
    expect(reload).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(20000);
    expect(reload).toHaveBeenCalledTimes(1);
    stop();
  });
  it('never reloads in the middle of a visit', async () => {
    const { flow, reload, stop } = setup('attract');
    flow.step = 'colors';
    await vi.advanceTimersByTimeAsync(10 * 60000);
    expect(reload).not.toHaveBeenCalled();
    stop();
  });
  it('does not reload a start screen nobody has used', async () => {
    const { reload, stop } = setup('attract');
    await vi.advanceTimersByTimeAsync(10 * 60000);
    expect(reload).not.toHaveBeenCalled();
    stop();
  });
  it('skips the reload while the site is unreachable and tries again later', async () => {
    let up = false;
    const { flow, reload, stop } = setup('attract', () => Promise.resolve(up));
    flow.step = 'mark';
    await vi.advanceTimersByTimeAsync(10000);
    flow.step = 'attract';
    await vi.advanceTimersByTimeAsync(60000);
    expect(reload).not.toHaveBeenCalled();
    up = true;
    await vi.advanceTimersByTimeAsync(10000);
    expect(reload).toHaveBeenCalledTimes(1);
    stop();
  });
});
