import { SUPABASE_URL, SUPABASE_KEY, LOGO_PUBLIC } from './config.js';
import { LOGO_CREST } from './crest.js';

export const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/gif'];
export const MAX_INPUT_BYTES = 10 * 1024 * 1024;
const MAX_DATA_URL = 300000;
const DATA_URL = /^data:image\/(png|webp);base64,[A-Za-z0-9+/]+=*$/;
const LOGO_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A logo value is either a small PNG/WebP data URL (this session) or the id of a stored logo. */
export const isLogoId = (v) => typeof v === 'string' && LOGO_ID.test(v);
export const isLogoValue = (v) => typeof v === 'string' && (isLogoId(v) || (v.length <= MAX_DATA_URL && DATA_URL.test(v)));

export const logoSrc = (v) => (isLogoId(v) ? `${SUPABASE_URL}/storage/v1/object/public/avca/logos/${v}.png` : v);

/** Scale (w, h) to fit inside a max x max box. Never upscales. */
export function fitBox(w, h, max) {
  const s = Math.min(1, max / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)) };
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('read')); };
    img.src = url;
  });
}

/** Crop away fully transparent edges so the logo fills its slot. */
function trimBox(ctx, w, h) {
  const { data } = ctx.getImageData(0, 0, w, h);
  let x0 = w; let y0 = h; let x1 = -1; let y1 = -1;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (data[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
  }
  return x1 < 0 ? { x: 0, y: 0, w, h } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/**
 * Turn an uploaded file into a small PNG data URL. Everything is redrawn through a canvas,
 * so an SVG's scripts or a JPEG's metadata never travel with the logo.
 */
export async function processLogo(file) {
  if (!file || !LOGO_TYPES.includes(file.type)) throw new Error('type');
  if (file.size > MAX_INPUT_BYTES) throw new Error('size');
  const img = await loadImage(file);
  const nw = img.naturalWidth || 512; const nh = img.naturalHeight || 512;
  const first = fitBox(nw, nh, 640);
  const work = document.createElement('canvas');
  work.width = first.w; work.height = first.h;
  const wctx = work.getContext('2d', { willReadFrequently: true });
  wctx.drawImage(img, 0, 0, first.w, first.h);
  const box = trimBox(wctx, first.w, first.h);
  for (const max of [320, 240, 180]) {
    const out = fitBox(box.w, box.h, max);
    const c = document.createElement('canvas');
    c.width = out.w; c.height = out.h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(work, box.x, box.y, box.w, box.h, 0, 0, out.w, out.h);
    const url = c.toDataURL('image/png');
    if (url.length <= 200000) return url;
  }
  throw new Error('size');
}

const dataUrlToBlob = (url) => {
  const bin = atob(url.split(',')[1]);
  return new Blob([Uint8Array.from(bin, (ch) => ch.charCodeAt(0))], { type: 'image/png' });
};

/**
 * Store the logo so take-home links can show it. Off until LOGO_PUBLIC is turned on
 * (it needs the storage policy in supabase/003_logo_uploads.sql). Returns the logo id or null.
 */
export async function storeLogo(dataUrl, id) {
  if (!LOGO_PUBLIC || !isLogoValue(dataUrl) || isLogoId(dataUrl) || !isLogoId(id)) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/avca/logos/${id}.png`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'image/png', 'x-upsert': 'false' },
      body: dataUrlToBlob(dataUrl),
    });
    return res.ok ? id : null;
  } catch {
    return null;
  }
}

/**
 * Before a lead goes out: if the visitor's own logo is the chosen mark, store it publicly and swap its id
 * into the design, so the take-home link shows their logo. Never blocks the lead: on failure or after
 * `timeoutMs` the design comes back unchanged (the link then shows the Shield).
 */
// Uploads in flight or done, by logo data URL: one upload per logo, started the moment it is picked.
const uploads = new Map();

/** Start storing a picked logo in the background. Returns a promise of its id, or null if storing failed. */
export function beginLogoStore(dataUrl, store = storeLogo) {
  if (!isLogoValue(dataUrl) || isLogoId(dataUrl)) return Promise.resolve(null);
  if (!uploads.has(dataUrl)) {
    const id = newId();
    const p = Promise.resolve().then(() => store(dataUrl, id)).then((r) => (r === id ? id : null)).catch(() => null);
    p.then((r) => { if (!r) uploads.delete(dataUrl); }); // failed: let a later attempt retry
    uploads.set(dataUrl, p);
  }
  return uploads.get(dataUrl);
}

/**
 * Before a lead goes out: if the visitor's own logo is the chosen mark, swap the stored logo's id into the
 * design so the take-home link shows their logo. The upload normally started when they picked it
 * (beginLogoStore); here we wait at most `timeoutMs` more. Never blocks the lead: on failure or timeout
 * the design comes back unchanged (the link then shows the Shield).
 */
export async function prepareLogo(design, store = storeLogo, timeoutMs = 4000) {
  if (design.crest !== LOGO_CREST || !isLogoValue(design.logo) || isLogoId(design.logo)) return design;
  let timer;
  const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve(null), timeoutMs); });
  const stored = await Promise.race([beginLogoStore(design.logo, store), timeout]);
  clearTimeout(timer);
  return stored ? { ...design, logo: stored } : design;
}

const newId = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16); }));
