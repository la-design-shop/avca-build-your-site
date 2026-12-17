/*
 * Motion engine for the site templates. It mirrors the Design Shop's Beaver Builder vocabulary:
 * fade-up (rise), fade-in (fade), fade-left/right, zoom-in, number counters, tickers,
 * slick-style carousels and hero slideshows. Everything respects prefers-reduced-motion.
 */
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const ENTRANCE = ['rise', 'fade', 'left', 'right', 'zoom', 'draw', 'slide', 'count'];

function countUp(el) {
  const to = Number(el.dataset.to || 0);
  const suffix = el.dataset.suffix || '';
  const dec = Number(el.dataset.dec || 0);
  const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
  if (reduced()) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const dur = 1600;
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    const v = to * (1 - (1 - p) ** 3);
    el.textContent = fmt(dec ? v : Math.round(v));
    if (p < 1) requestAnimationFrame(tick);
  };
  el.textContent = fmt(0);
  requestAnimationFrame(tick);
}

/** Cross-fades the <i> slides inside a [data-anim="slideshow"] element. */
function runSlideshow(el) {
  const slides = [...el.children].filter((c) => c.tagName === 'I');
  if (slides.length < 2) return () => {};
  let k = Math.max(0, slides.findIndex((s) => s.classList.contains('on')));
  const id = setInterval(() => {
    slides[k].classList.remove('on');
    k = (k + 1) % slides.length;
    slides[k].classList.add('on');
  }, Number(el.dataset.every || 5000));
  return () => clearInterval(id);
}

/** Slick-style carousel: moves .trk by one card every few seconds and keeps the dots in step. */
function runCarousel(el) {
  const trk = el.querySelector('.trk');
  if (!trk) return () => {};
  // the visible count can drop at phone widths (CSS sets --per), so read it each step
  const perNow = () => {
    const v = typeof getComputedStyle === 'function' ? parseFloat(getComputedStyle(el).getPropertyValue('--per')) : NaN;
    return Number.isFinite(v) && v > 0 ? v : Number(el.dataset.per || 1);
  };
  const dots = [...el.querySelectorAll('nav > b')];
  const go = (i) => {
    el.dataset.i = String(i);
    trk.style.transform = `translateX(${-(100 / perNow()) * i}%)`;
    dots.forEach((d, n) => d.classList.toggle('on', n === i % Math.max(1, dots.length)));
  };
  el.dataset.i = '0';
  if (trk.children.length < 2) return () => {};
  const id = setInterval(() => {
    const stops = Math.max(1, trk.children.length - Math.round(perNow()) + 1);
    go((Number(el.dataset.i) + 1) % stops);
  }, Number(el.dataset.every || 4000));
  return () => clearInterval(id);
}

/** Ambient motion that runs while editing and on the reveal: photo zoom, tickers, slideshows, carousels. */
export function startAmbient(root) {
  if (reduced()) return () => {};
  root.querySelectorAll('[data-anim="kenburns"],[data-anim="ticker"],[data-anim="vticker"]').forEach((el) => el.classList.add('is-in'));
  const stops = [
    ...[...root.querySelectorAll('[data-anim="slideshow"]')].map(runSlideshow),
    ...[...root.querySelectorAll('[data-anim="carousel"]')].map(runCarousel),
  ];
  return () => stops.forEach((s) => s());
}

/**
 * Full entrance: staggered fade-ups, slides, zooms and count-ups as elements enter the scroll root,
 * plus the ambient loops. Returns a stop() function.
 */
export function animateIn(root, scrollRoot = null) {
  const stopAmbient = startAmbient(root);
  const els = [...root.querySelectorAll('[data-anim]')].filter((el) => ENTRANCE.includes(el.dataset.anim));
  if (reduced()) { els.forEach((el) => el.classList.add('is-in')); return stopAmbient; }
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
  }, { root: scrollRoot, threshold: 0.12 });
  // force a reflow so the "out" state paints before transitioning in
  void root.offsetHeight;
  els.forEach((el) => io.observe(el));
  return () => { io.disconnect(); stopAmbient(); };
}
