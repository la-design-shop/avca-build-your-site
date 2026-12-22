import { SPORT_INFO, SPORT_IDS, DEFAULT_SPORT } from './sports.js';
import { siteReachable } from './kiosk.js';

export const SPORT_KEY = 'ds:sport';
const HOLD_MS = 2000;

const safeStorage = () => { try { return window.localStorage; } catch { return { getItem: () => null, setItem: () => {}, removeItem: () => {} }; } };

/** The sport this link or this device is set to, or null when it follows the settings page. */
function setSport(search, storage) {
  const fromLink = new URLSearchParams(search).get('sport');
  if (SPORT_IDS.includes(fromLink)) return fromLink;
  let saved = null;
  try { saved = storage.getItem(SPORT_KEY); } catch { /* storage blocked */ }
  return SPORT_IDS.includes(saved) ? saved : null;
}
/** The link's ?sport= first, then what an admin last set on this device, then the settings page's default. */
export const getSport = (search = '', storage = safeStorage(), fallback = DEFAULT_SPORT) => setSport(search, storage) || fallback;
export const sportIsFixed = (search = '', storage = safeStorage()) => setSport(search, storage) !== null;

/** This page's address in another sport (or no set sport), without the admin flag. */
export function sportUrl(sport, href = location.href) {
  const u = new URL(href);
  u.searchParams.delete('admin');
  if (sport) u.searchParams.set('sport', sport); else u.searchParams.delete('sport');
  return u.href;
}

/** The link visitors use on their own phone (the kiosk's QR code, and "Build your own" on a finished site). */
export const phoneUrl = (sport, href = location.href) => new URL(`./${sport ? `?sport=${sport}` : ''}#phone`, href).href;

/**
 * Save the sport on this device (null: follow the settings page) and reload into it, which also clears whatever a visitor had started.
 * Unsent leads stay queued. Returns false, changing nothing, when the site can't be reached.
 */
export async function applySport(sport, { storage = safeStorage(), href = location.href, canReach = siteReachable, go } = {}) {
  if ((sport !== null && !SPORT_IDS.includes(sport)) || !(await canReach())) return false;
  try { if (sport) storage.setItem(SPORT_KEY, sport); else storage.removeItem(SPORT_KEY); } catch { /* storage blocked: the address still carries it */ }
  const url = sportUrl(sport, href);
  if (go) go(url);
  else { history.replaceState(null, '', url); location.reload(); }
  return true;
}

/** Open the panel after a two second hold on `el`. The click that ends a hold is swallowed, so it can't start a build. */
export function armAdmin(el, open, holdMs = HOLD_MS) {
  let timer = 0;
  let held = false;
  const cancel = () => clearTimeout(timer);
  el.addEventListener('pointerdown', () => { held = false; cancel(); timer = setTimeout(() => { held = true; open(); }, holdMs); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => el.addEventListener(e, cancel));
  el.addEventListener('contextmenu', (e) => e.preventDefault()); // a long press on a touchscreen opens Chrome's image menu
  el.addEventListener('click', (e) => { if (held) { e.stopPropagation(); held = false; } });
}

/** The admin panel: pick the sport for this device, or reset it. `current` is null when it follows the settings page. */
export function showAdmin(box, current, apply = applySport) {
  let picked = current;
  const close = () => { box.hidden = true; box.innerHTML = ''; };
  box.hidden = false;
  box.innerHTML = `<div class="adm" role="dialog" aria-modal="true" aria-labelledby="adm-title">
    <p class="eyebrow">Admin</p>
    <h2 id="adm-title">Set up this screen</h2>
    <p class="adm-sub">This changes this device only. The settings page changes every screen.</p>
    <div class="adm-sports">${SPORT_IDS.map((id) => `<button type="button" data-sport="${id}" aria-pressed="${id === current}"><svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SPORT_INFO[id].glyph}</svg><b>${SPORT_INFO[id].label}</b></button>`).join('')}</div>
    <button type="button" class="adm-follow" data-sport="" aria-pressed="${current === null}">Follow the settings page</button>
    <a class="adm-link" href="settings.html">Open the settings page</a>
    <p class="err" id="adm-err" role="alert"></p>
    <div class="adm-nav"><button type="button" class="btn ghost" id="adm-close">Cancel</button><button type="button" class="btn go" id="adm-go"></button></div>
  </div>`;
  const goBtn = box.querySelector('#adm-go');
  const sync = () => {
    box.querySelectorAll('[data-sport]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.sport || null) === picked)));
    goBtn.textContent = picked === current ? 'Reset this screen' : !picked ? 'Follow the settings page' : `Switch to ${SPORT_INFO[picked].label.toLowerCase()}`;
  };
  sync();
  box.onclick = async (e) => {
    e.stopPropagation();
    const sport = e.target.closest('[data-sport]');
    if (sport) { picked = sport.dataset.sport || null; sync(); return; }
    if (e.target.closest('#adm-close')) { close(); return; }
    if (!e.target.closest('#adm-go')) return;
    goBtn.disabled = true; goBtn.textContent = 'Loading';
    if (!(await apply(picked))) {
      goBtn.disabled = false; sync();
      box.querySelector('#adm-err').textContent = "No connection, so nothing changed. Check the Wi-Fi and try again.";
    }
  };
  goBtn.focus({ preventScroll: true });
}
