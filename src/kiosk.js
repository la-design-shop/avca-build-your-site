const EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'input'];

/**
 * Booth only: send an abandoned build back to the attract screen so the next visitor starts clean.
 * `perStep` gives some steps a longer window (the reveal plays a full page on its own).
 */
export function startIdleReset(flow, ms = 60000, target = document, perStep = {}) {
  let t = 0;
  let armedFor = null;
  const arm = () => {
    clearTimeout(t);
    armedFor = flow.step;
    t = setTimeout(() => {
      if (flow.step !== armedFor) { arm(); return; }
      if (flow.step !== 'attract') flow.reset();
    }, perStep[flow.step] ?? ms);
  };
  EVENTS.forEach((e) => target.addEventListener(e, arm, { passive: true }));
  arm();
  return () => { clearTimeout(t); EVENTS.forEach((e) => target.removeEventListener(e, arm)); };
}

/**
 * Booth only: keep an unattended kiosk healthy for a full show day.
 * - An uncaught error sends the screen back to the start, so a visitor never sees a frozen step.
 * - Errors that keep coming (3+ in a minute) reload the page.
 * - After `maxAgeMs`, the page reloads itself, but only on the start screen after `quietMs` without a touch,
 *   so long-running memory growth can't build up. Unsent leads survive reloads (they queue in localStorage).
 */
export function startKioskHealth(flow, { target = window, reload = () => location.reload(), maxAgeMs = 60 * 60000, quietMs = 60000 } = {}) {
  const born = Date.now();
  let lastTouch = Date.now();
  let errors = [];
  let reloading = false;
  const restart = () => { if (!reloading) { reloading = true; reload(); } };
  const touched = () => { lastTouch = Date.now(); };
  const onError = () => {
    const now = Date.now();
    errors = errors.filter((t) => now - t < 60000).concat(now);
    if (errors.length > 3) { restart(); return; }
    if (flow.step !== 'attract') { try { flow.reset(); } catch { restart(); } }
  };
  const tick = setInterval(() => {
    const now = Date.now();
    if (now - born >= maxAgeMs && flow.step === 'attract' && now - lastTouch >= quietMs) restart();
  }, 30000);
  EVENTS.forEach((e) => target.addEventListener(e, touched, { passive: true }));
  target.addEventListener('error', onError);
  target.addEventListener('unhandledrejection', onError);
  return () => {
    clearInterval(tick);
    EVENTS.forEach((e) => target.removeEventListener(e, touched));
    target.removeEventListener('error', onError);
    target.removeEventListener('unhandledrejection', onError);
  };
}
