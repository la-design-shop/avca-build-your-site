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
