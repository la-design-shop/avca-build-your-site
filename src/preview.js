import { renderHome } from './templates/index.js';
import { startAmbient, armEntrances, wireInteractions } from './motion.js';
import { showToast } from './toast.js';

const WIDTH = { desktop: 1440, phone: 390 };
const REBUILD_GAP = 300;
const FOCUS = {
  hero: { sel: '[data-zone="hero"] h1', fill: 0.62 },
  nav: { sel: '[data-zone="nav"] .crest-wrap', fill: 0.22, max: 2 },
  programs: { sel: '[data-zone="programs"]', fill: 0.96 },
};

/** Next vertical offset for a scrolled page: content moves up as you scroll down, clamped to its ends. */
export function clampScroll(ty, dy, vh, ch) {
  return Math.min(0, Math.max(Math.min(0, vh - ch), ty - dy));
}

function boxIn(el, root) {
  let x = 0; let y = 0; let n = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** A scaled live render of a homepage inside `host`, with a zooming camera. */
export function mountPreview(host, { scroll = false } = {}) {
  host.classList.add('pv');
  host.innerHTML = `<div class="pv-vp"><div class="pv-canvas${scroll ? '' : ' static'}"></div></div>${scroll ? '<span class="pv-hint" aria-hidden="true">Scroll to explore</span>' : ''}`;
  if (scroll) host.classList.add('live');
  const vp = host.querySelector('.pv-vp');
  const canvas = host.querySelector('.pv-canvas');
  let device = 'desktop';
  let zone = 'page';
  let lastKey = '';
  // Free scroll: the visitor took over the camera. Full-width page, offset `freeY`.
  let free = false;
  let freeY = 0;
  let cur = { s: 1, ty: 0 };

  function applyFree() {
    const s = vp.clientWidth / WIDTH[device];
    freeY = clampScroll(freeY, 0, vp.clientHeight, canvas.scrollHeight * s);
    canvas.style.transform = `translate(0px, ${freeY}px) scale(${s})`;
  }

  function camera() {
    if (free) { applyFree(); return; }
    const cw = WIDTH[device];
    const vw = vp.clientWidth; const vh = vp.clientHeight;
    if (!vw) return;
    const base = vw / cw;
    let s = base; let tx = 0; let ty = 0;
    const f = FOCUS[zone];
    const target = f && canvas.querySelector(f.sel);
    if (target) {
      const b = boxIn(target, canvas);
      s = Math.min(Math.max(Math.min((vw * f.fill) / b.w, (vh * f.fill) / b.h), base), base * (f.max || 3.2));
      tx = vw / 2 - (b.x + b.w / 2) * s;
      ty = vh / 2 - (b.y + b.h / 2) * s;
      const ch = canvas.scrollHeight;
      tx = Math.min(0, Math.max(vw - cw * s, tx));
      ty = Math.min(0, Math.max(vh - ch * s, ty));
    }
    canvas.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    cur = { s, ty };
  }

  function scrollBy(dy) {
    if (!vp.clientWidth) return;
    const base = vp.clientWidth / WIDTH[device];
    if (!free) {
      // start from whatever the camera was showing, at full-page scale
      const centerY = (vp.clientHeight / 2 - cur.ty) / cur.s;
      freeY = vp.clientHeight / 2 - centerY * base;
      free = true;
      host.classList.add('free');
    }
    freeY = clampScroll(freeY, dy, vp.clientHeight, canvas.scrollHeight * base);
    applyFree();
  }

  if (scroll) {
    vp.addEventListener('wheel', (e) => { e.preventDefault(); scrollBy(e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY); }, { passive: false });
    let lastY = null;
    vp.addEventListener('touchstart', (e) => { lastY = e.touches[0].clientY; }, { passive: true });
    vp.addEventListener('touchmove', (e) => {
      if (lastY === null) return;
      e.preventDefault();
      const y = e.touches[0].clientY;
      scrollBy(lastY - y);
      lastY = y;
    }, { passive: false });
    vp.addEventListener('touchend', () => { lastY = null; });
  }

  let stopAmbient = () => {};
  let stopEntrances = () => {};
  let fresh = false;
  let pending = null;
  let pendingTimer = 0;
  let lastBuild = 0;
  // the example behaves like a real site: dots and arrows work, links show a friendly note
  if (scroll) wireInteractions(canvas, (msg) => showToast(host, msg));
  const ro = new ResizeObserver(camera);
  ro.observe(vp);

  return {
    el: host,
    canvas,
    render(design, opts = {}) {
      if ((opts.zone && opts.zone !== zone) || (opts.device && opts.device !== device)) { free = false; host.classList.remove('free'); }
      if (opts.device) device = opts.device;
      if (opts.zone) zone = opts.zone;
      host.dataset.device = device;
      canvas.style.width = `${WIDTH[device]}px`;
      // Rapid updates (typing a name) are grouped: rebuild at most every REBUILD_GAP ms, then once more with
      // the final value. Each rebuild replaces a full homepage, which is the memory pressure on phones.
      pending = design;
      const wait = REBUILD_GAP - (Date.now() - lastBuild);
      clearTimeout(pendingTimer);
      if (lastKey && wait > 0) { pendingTimer = setTimeout(() => build(pending), wait); return; }
      build(design);
    },
    /** Drop the rendered page (and its timers) to free memory; the next render builds it again. */
    clear() {
      clearTimeout(pendingTimer);
      stopAmbient(); stopEntrances();
      stopAmbient = () => {}; stopEntrances = () => {};
      canvas.innerHTML = '';
      lastKey = '';
    },
    focus(z) { zone = z; camera(); },
    get device() { return device; },
  };

  function build(design) {
      lastBuild = Date.now();
      const html = renderHome(design);
      const key = `${device}|${html}`;
      if (key !== lastKey) {
        const styleChanged = !lastKey.includes(`tpl-${design.style}`);
        stopAmbient(); stopEntrances();
        canvas.innerHTML = html;
        stopAmbient = startAmbient(canvas);
        fresh = true;
        if (styleChanged && lastKey) { host.classList.remove('swap'); void host.offsetWidth; host.classList.add('swap'); }
        lastKey = key;
      }
      requestAnimationFrame(() => {
        camera();
        // arm after the camera has placed the page, so what is on screen shows without a flash
        if (fresh && scroll) { fresh = false; stopEntrances = armEntrances(canvas, vp); }
      });
  }
}
