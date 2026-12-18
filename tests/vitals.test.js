import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { startVitals } from '../src/vitals.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const memStore = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const frames = () => {
  let cb = null;
  const raf = (f) => { cb = f; return 1; };
  const run = (t) => { const f = cb; cb = null; f && f(t); };
  return { raf, run };
};
const base = (over = {}) => ({
  mode: 'booth', getStep: () => 'colors', send: vi.fn(), storage: memStore(),
  nav: { deviceMemory: 2, hardwareConcurrency: 4, userAgent: 'test' }, gpu: () => 'Mali-G52',
  perf: {}, doc: { visibilityState: 'visible' }, raf: frames().raf, ...over,
});

describe('kiosk vitals', () => {
  it('reports the kiosk hardware at most once per half hour, even across reloads', () => {
    const opts = base();
    startVitals(opts)();
    startVitals({ ...opts, send: opts.send })();
    expect(opts.send).toHaveBeenCalledTimes(1);
    const row = opts.send.mock.calls[0][0];
    expect(row.kind).toBe('health');
    expect(JSON.parse(row.message)).toMatchObject({ ram_gb: 2, cores: 4, gpu: 'Mali-G52' });
  });
  it('reports a step where the screen froze repeatedly, but not a single hitch', () => {
    const f = frames();
    const opts = base({ raf: f.raf, storage: memStore() });
    const stop = startVitals(opts);
    let t = 0;
    f.run(t);
    f.run(t += 600); // one hitch
    for (let i = 0; i < 20; i++) f.run(t += 16);
    expect(opts.send.mock.calls.filter((c) => c[0].kind === 'jank')).toHaveLength(0);
    f.run(t += 500); f.run(t += 700);
    const jank = opts.send.mock.calls.filter((c) => c[0].kind === 'jank');
    expect(jank).toHaveLength(1);
    expect(jank[0][0].step).toBe('colors');
    expect(JSON.parse(jank[0][0].message)).toMatchObject({ stalls: 3, worst_ms: 700 });
    f.run(t += 900); // same step again: not reported twice
    expect(opts.send.mock.calls.filter((c) => c[0].kind === 'jank')).toHaveLength(1);
    stop();
  });
  it('ignores gaps while the screen is hidden', () => {
    const f = frames();
    const doc = { visibilityState: 'hidden' };
    const opts = base({ raf: f.raf, doc });
    const stop = startVitals(opts);
    let t = 0; f.run(t); f.run(t += 5000); f.run(t += 5000); f.run(t += 5000);
    expect(opts.send.mock.calls.filter((c) => c[0].kind === 'jank')).toHaveLength(0);
    stop();
  });
  it('reports once when page memory runs high', () => {
    const perf = { memory: { usedJSHeapSize: 80, jsHeapSizeLimit: 100 } };
    const opts = base({ perf });
    const stop = startVitals(opts);
    vi.advanceTimersByTime(65000);
    expect(opts.send.mock.calls.filter((c) => c[0].kind === 'memory')).toHaveLength(1);
    stop();
  });
});
