const EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'input'];

/** Booth only: send an abandoned build back to the attract screen so the next visitor starts clean. */
export function startIdleReset(flow, ms = 60000, target = document) {
  let t = 0;
  const arm = () => {
    clearTimeout(t);
    t = setTimeout(() => { if (flow.step !== 'attract') flow.reset(); }, ms);
  };
  EVENTS.forEach((e) => target.addEventListener(e, arm, { passive: true }));
  arm();
  return () => { clearTimeout(t); EVENTS.forEach((e) => target.removeEventListener(e, arm)); };
}
