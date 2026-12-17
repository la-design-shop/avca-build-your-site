import { normalizeDesign } from './state.js';
import { isLogoId } from './logo.js';
import { LOGO_CREST } from './crest.js';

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

// A stored logo id rides on the link as an 8th value. A session-only data URL never does: the crest stands in.
export function encodeDesign(design) {
  const d = normalizeDesign(design);
  const stored = isLogoId(d.logo);
  const vals = KEYS.map((k) => (k === 'crest' && d.crest === LOGO_CREST && !stored ? 0 : d[k]));
  if (stored) vals.push(d.logo);
  return toB64Url(JSON.stringify(vals));
}

export function decodeDesign(str) {
  if (!str || typeof str !== 'string') return null;
  try {
    const arr = JSON.parse(fromB64Url(str));
    if (!Array.isArray(arr) || (arr.length !== KEYS.length && arr.length !== KEYS.length + 1)) return null;
    const logo = arr.length > KEYS.length && isLogoId(arr[KEYS.length]) ? arr[KEYS.length] : '';
    return normalizeDesign({ ...Object.fromEntries(KEYS.map((k, i) => [k, arr[i]])), logo });
  } catch {
    return null;
  }
}
