import { sendError } from './errors.js';

const SENT = 'avca:vitals';
const HALF_HOUR = 30 * 60000;
const STALL_MS = 250; // a frame gap this long is a visible freeze
const STALLS = 3; // this many within WINDOW_MS on one step gets reported
const WINDOW_MS = 30000;
const MAX_JANK = 5;
const cut = (v, n) => (v == null ? null : String(v).slice(0, n));

/** The graphics chip's name, from a throwaway WebGL context that is released right away. */
export function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) return null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return name;
  } catch {
    return null;
  }
}

/**
 * Kiosk self-reporting into public.client_errors, so problems on the booth hardware show up without anyone
 * filming the screen:
 * - 'health': the kiosk's RAM, cores, graphics chip and screen, at most once per half hour.
 * - 'jank': a step where the screen froze (frame gaps over 250 ms) 3+ times in 30 s, once per step per page.
 * - 'memory': the page's script memory passing 70% of its limit, once per page.
 */
export function startVitals({
  mode, getStep, send = sendError, storage = safeSession(), nav = navigator, perf = performance,
  doc = document, raf = (f) => requestAnimationFrame(f), gpu = gpuName, everyMs = 30000,
} = {}) {
  const row = (kind, data, step = getStep()) => {
    try {
      send({ mode, step: cut(step, 20), kind, message: cut(JSON.stringify(data), 500), page: cut(location.pathname + location.search, 300), user_agent: cut(nav.userAgent, 400) });
    } catch { /* reporting must never break the page */ }
  };

  try {
    const last = Number(storage.getItem(SENT)) || 0;
    if (Date.now() - last >= HALF_HOUR) {
      storage.setItem(SENT, String(Date.now()));
      const scr = globalThis.screen || {};
      row('health', {
        ram_gb: nav.deviceMemory ?? null, cores: nav.hardwareConcurrency ?? null, gpu: gpu(),
        screen: `${scr.width || 0}x${scr.height || 0}`, dpr: globalThis.devicePixelRatio || 1,
        heap_limit_mb: perf.memory ? Math.round(perf.memory.jsHeapSizeLimit / 1e6) : null,
      });
    }
  } catch { /* storage blocked */ }

  let running = true;
  let prev = null;
  let stalls = [];
  let jankSent = 0;
  const reportedSteps = new Set();
  const frame = (t) => {
    if (!running) return;
    if (prev != null && doc.visibilityState === 'visible') {
      const gap = t - prev;
      if (gap > STALL_MS) {
        const step = getStep();
        stalls = stalls.filter((s) => t - s.t < WINDOW_MS && s.step === step).concat({ t, gap, step });
        if (stalls.length >= STALLS && !reportedSteps.has(step) && jankSent < MAX_JANK) {
          reportedSteps.add(step); jankSent += 1;
          row('jank', { stalls: stalls.length, worst_ms: Math.round(Math.max(...stalls.map((s) => s.gap))) }, step);
        }
      }
    }
    prev = doc.visibilityState === 'visible' ? t : null;
    raf(frame);
  };
  raf(frame);

  let memSent = false;
  const tick = setInterval(() => {
    const m = perf.memory;
    if (memSent || !m || !m.jsHeapSizeLimit) return;
    const share = m.usedJSHeapSize / m.jsHeapSizeLimit;
    if (share > 0.7) { memSent = true; row('memory', { used_mb: Math.round(m.usedJSHeapSize / 1e6), share: Math.round(share * 100) / 100 }); }
  }, everyMs);

  return () => { running = false; clearInterval(tick); };
}

function safeSession() {
  try { return window.sessionStorage; } catch { return { getItem: () => null, setItem: () => {} }; }
}
