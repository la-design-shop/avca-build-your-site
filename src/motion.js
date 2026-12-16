const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function countUp(el) {
  const to = Number(el.dataset.to || 0);
  const suffix = el.dataset.suffix || '';
  if (reduced()) { el.textContent = to.toLocaleString('en-US') + suffix; return; }
  const t0 = performance.now();
  const dur = 1400;
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    const v = Math.round(to * (1 - (1 - p) ** 3));
    el.textContent = v.toLocaleString('en-US') + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  el.textContent = '0' + suffix;
  requestAnimationFrame(tick);
}

/** Ambient motion that runs while editing: photo zoom and tickers. */
export function startAmbient(root) {
  if (reduced()) return;
  root.querySelectorAll('[data-anim="kenburns"],[data-anim="ticker"]').forEach((el) => el.classList.add('is-in'));
}

/**
 * Full entrance: staggered rises, slides and count-ups as elements enter the scroll root.
 * Returns a stop() function.
 */
export function animateIn(root, scrollRoot = null) {
  const els = [...root.querySelectorAll('[data-anim]')];
  if (reduced()) { els.forEach((el) => el.classList.add('is-in')); return () => {}; }
  els.forEach((el) => {
    el.classList.remove('is-in');
    if (el.dataset.anim === 'count') el.textContent = '0' + (el.dataset.suffix || '');
  });
  // stagger siblings that enter together
  let lastParent = null; let n = 0;
  els.forEach((el) => {
    if (el.parentElement !== lastParent) { lastParent = el.parentElement; n = 0; }
    el.style.setProperty('--d', `${Math.min(n, 6) * 90}ms`); n += 1;
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('is-in');
      if (el.dataset.anim === 'count') countUp(el);
      io.unobserve(el);
    });
  }, { root: scrollRoot, threshold: 0.15 });
  // force a reflow so the "out" state paints before transitioning in
  void root.offsetHeight;
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
