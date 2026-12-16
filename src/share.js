import { normalizeDesign } from './state.js';

const KEYS = ['style', 'name', 'est', 'sport', 'primary', 'secondary', 'crest'];

function toB64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64Url(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeDesign(design) {
  const d = normalizeDesign(design);
  return toB64Url(JSON.stringify(KEYS.map((k) => d[k])));
}

export function decodeDesign(str) {
  if (!str || typeof str !== 'string') return null;
  try {
    const arr = JSON.parse(fromB64Url(str));
    if (!Array.isArray(arr) || arr.length !== KEYS.length) return null;
    return normalizeDesign(Object.fromEntries(KEYS.map((k, i) => [k, arr[i]])));
  } catch {
    return null;
  }
}
