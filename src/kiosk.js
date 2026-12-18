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

/** True when the site answers, so a reload can't strand the kiosk on Chrome's offline page. */
export async function siteReachable(url = location.href) {
  try {
    const r = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    return r.ok;
  } catch {
    return false;
  }
}

/**
 * Booth only: keep an unattended kiosk healthy for a full show day.
 * - An uncaught error sends the screen back to the start, so a visitor never sees a frozen step.
 * - Errors that keep coming (3+ in a minute) reload the page.
 * - Clean slate per visitor: once someone has used it and the start screen has been quiet for `sessionQuietMs`,
 *   the page reloads. That frees all the images and screens the last visitor built, which the kiosk's
 *   graphics chip runs short of.
 * - After `maxAgeMs`, the page reloads anyway (start screen only, after `quietMs` without a touch).
 * Every reload first checks the site is reachable; if not, it waits and tries again on the next check.
 * Unsent leads survive reloads (they queue in localStorage).
 */
export function startKioskHealth(flow, {
  target = window, reload = () => location.reload(), canReach = siteReachable,
  maxAgeMs = 60 * 60000, quietMs = 60000, sessionQuietMs = 20000, everyMs = 5000,
} = {}) {
  const born = Date.now();
  let lastTouch = Date.now();
  let attractSince = flow.step === 'attract' ? Date.now() : 0;
  let used = false;
  let errors = [];
  let reloading = false;
  const restart = async () => {
    if (reloading) return;
    reloading = true;
    let ok = false;
    try { ok = await canReach(); } catch { ok = false; }
    if (ok) reload(); else reloading = false;
  };
  const touched = () => { lastTouch = Date.now(); };
  const onError = () => {
    const now = Date.now();
    errors = errors.filter((t) => now - t < 60000).concat(now);
    if (errors.length > 3) { restart(); return; }
    if (flow.step !== 'attract') { try { flow.reset(); } catch { restart(); } }
  };
  const tick = setInterval(() => {
    const now = Date.now();
    if (flow.step !== 'attract') { used = true; attractSince = 0; return; }
    if (!attractSince) attractSince = now;
    const quiet = Math.min(now - lastTouch, now - attractSince);
    if (used && quiet >= sessionQuietMs) restart();
    else if (now - born >= maxAgeMs && now - lastTouch >= quietMs) restart();
  }, everyMs);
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
