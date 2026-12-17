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

/** Thumbnails ([data-show]) near a slideshow follow the slide that is showing. */
function syncThumbs(el, k) {
  let n = el.parentElement;
  for (let up = 0; n && up < 4; up += 1, n = n.parentElement) {
    const thumbs = n.querySelectorAll('[data-show]');
    if (thumbs.length) { thumbs.forEach((t) => t.classList.toggle('on', Number(t.dataset.show) === k)); return; }
  }
}

/** Gives a slideshow show/step controls (used by its timer and by arrows and thumbnails). */
function controlSlideshow(el) {
  if (el._show) return el;
  const slides = [...el.children].filter((c) => c.tagName === 'I');
  el._show = (i) => {
    if (!slides.length) return;
    const k = ((i % slides.length) + slides.length) % slides.length;
    slides.forEach((sl, n) => sl.classList.toggle('on', n === k));
    syncThumbs(el, k);
  };
  el._step = (dir) => el._show(Math.max(0, slides.findIndex((sl) => sl.classList.contains('on'))) + dir);
  return el;
}

/** Cross-fades the <i> slides inside a [data-anim="slideshow"] element. */
function runSlideshow(el) {
  controlSlideshow(el);
  if ([...el.children].filter((c) => c.tagName === 'I').length < 2) return () => {};
  const id = setInterval(() => el._step(1), Number(el.dataset.every || 5000));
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
  el._go = go;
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
  root.querySelectorAll('[data-anim="slideshow"]').forEach(controlSlideshow);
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

/** What a visitor sees when they tap a link or button that would leave the example site. */
export const LEAVE_MESSAGE = 'This goes live on your real site. Keep scrolling to explore.';

/** The nearest ancestor (up to a few levels) that holds a slideshow or carousel. */
function nearestShow(el, stop) {
  for (let n = el.parentElement; n && n !== stop.parentElement; n = n.parentElement) {
    const s = n.querySelector('[data-anim="slideshow"],[data-anim="carousel"]');
    if (s) return s;
  }
  return null;
}

/**
 * Makes an example site feel real without leaving it: carousel dots, slideshow arrows and
 * thumbnails work; any other link or button calls onLeave(LEAVE_MESSAGE) and stays put.
 */
export function wireInteractions(root, onLeave) {
  const onClick = (e) => {
    const t = e.target.closest('[data-go],[data-show],[data-anim="carousel"] > nav > b,a,button');
    if (!t || !root.contains(t)) return;
    e.preventDefault();
    if (t.matches('[data-anim="carousel"] > nav > b')) {
      const car = t.closest('[data-anim="carousel"]');
      if (!car._go) runCarousel(car)();
      car._go([...car.querySelectorAll('nav > b')].indexOf(t));
      return;
    }
    if (t.dataset.go || t.dataset.show !== undefined) {
      const s = nearestShow(t, root);
      if (s && s.dataset.anim === 'slideshow') {
        controlSlideshow(s);
        if (t.dataset.go) s._step(t.dataset.go === 'prev' ? -1 : 1); else s._show(Number(t.dataset.show));
      } else if (s && s._go) {
        const i = Number(s.dataset.i || 0) + (t.dataset.go === 'prev' ? -1 : 1);
        s._go(Math.max(0, i));
      }
      return;
    }
    onLeave(LEAVE_MESSAGE);
  };
  root.addEventListener('click', onClick);
  return () => root.removeEventListener('click', onClick);
}

/**
 * Entrance animations inside a scrolling preview. Anything already in view shows at once
 * (so re-renders while typing don't flash); the rest animates in as it scrolls into view.
 */
export function armEntrances(root, scrollRoot) {
  const els = [...root.querySelectorAll('[data-anim]')].filter((el) => ENTRANCE.includes(el.dataset.anim));
  if (reduced() || typeof IntersectionObserver !== 'function') { els.forEach((el) => el.classList.add('is-in')); return () => {}; }
  const box = scrollRoot.getBoundingClientRect();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.dataset.anim === 'count') countUp(e.target);
      io.unobserve(e.target);
    });
  }, { root: scrollRoot, threshold: 0.12 });
  let lastParent = null; let n = 0;
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom > box.top && r.top < box.bottom && r.height > 0) { el.classList.add('is-in'); return; }
    if (el.parentElement !== lastParent) { lastParent = el.parentElement; n = 0; }
    el.style.setProperty('--d', `${Math.min(n, 6) * 90}ms`); n += 1;
    if (el.dataset.anim === 'count') el.textContent = '0' + (el.dataset.suffix || '');
    io.observe(el);
  });
  return () => io.disconnect();
}
