/**
 * Booth kiosk behavior. Browsers only allow fullscreen after a user gesture, so the first tap
 * anywhere (and every tap after someone presses Esc) asks for it. F toggles it for staff.
 * The pointer hides after 3 seconds without movement so the screen reads as a display.
 * Returns a function that removes the listeners.
 */
export function armFullscreen(doc, mode, win = window) {
  if (mode !== 'booth') return () => {};
  const root = doc.documentElement;
  const canFull = () => doc.fullscreenEnabled !== false && typeof root.requestFullscreen === 'function';
  // Kiosk apps (Chrome kiosk mode, an installed app) already fill the screen without reporting fullscreen;
  // asking again on every tap makes the screen jump, so only ask when browser bars are actually showing.
  const fillsScreen = () => win.innerWidth >= win.screen.width - 2 && win.innerHeight >= win.screen.height - 2;
  const enter = () => { if (canFull() && !doc.fullscreenElement && !fillsScreen()) root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); };
  const typing = (t) => t && t.closest && t.closest('input, textarea, select, [contenteditable]');

  const onDown = () => enter();
  const onKey = (e) => {
    if ((e.key !== 'f' && e.key !== 'F') || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
    if (doc.fullscreenElement) doc.exitFullscreen().catch(() => {}); else enter();
  };

  let timer = 0;
  const onMove = () => {
    doc.body.classList.remove('hide-cursor');
    clearTimeout(timer);
    timer = setTimeout(() => doc.body.classList.add('hide-cursor'), 3000);
  };

  // Mouse presses grant the gesture on pointerdown; touch screens only on release, so listen to click too.
  doc.addEventListener('pointerdown', onDown, true);
  doc.addEventListener('click', onDown, true);
  doc.addEventListener('keydown', onKey);
  doc.addEventListener('pointermove', onMove);
  onMove();
  return () => {
    clearTimeout(timer);
    doc.removeEventListener('pointerdown', onDown, true);
    doc.removeEventListener('click', onDown, true);
    doc.removeEventListener('keydown', onKey);
    doc.removeEventListener('pointermove', onMove);
    doc.body.classList.remove('hide-cursor');
  };
}
