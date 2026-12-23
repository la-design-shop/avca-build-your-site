import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { SPORT_IDS, DEFAULT_SPORT } from './sports.js';
import { siteReachable } from './kiosk.js';

/**
 * The switches on the settings page (settings.html), stored in one public row: supabase/008_app_settings.sql.
 * Anyone can read them; saving needs the passcode. The hourly lead task reads sheet_sync, follow_up_email,
 * email_since and event_name from the same row.
 */
export const SETTINGS_KEY = 'ds:settings';
/** Set on a device once someone signs in to settings there. It only decides whether the gear shows; it grants nothing. */
export const STAFF_KEY = 'ds:staff';
export const isStaffDevice = (storage = safeStorage()) => { try { return storage.getItem(STAFF_KEY) === '1'; } catch { return false; } };
export const setStaffDevice = (on, storage = safeStorage()) => { try { if (on) storage.setItem(STAFF_KEY, '1'); else storage.removeItem(STAFF_KEY); } catch { /* storage blocked: no gear */ } };

export const DEFAULT_SETTINGS = Object.freeze({
  default_sport: DEFAULT_SPORT, sports: SPORT_IDS, choose_sport: true, lead_form: true,
  sheet_sync: true, follow_up_email: false, event_name: '',
});
const FLAGS = ['choose_sport', 'lead_form', 'sheet_sync', 'follow_up_email'];

export function normalizeSettings(row) {
  const r = row && typeof row === 'object' ? row : {};
  const listed = SPORT_IDS.filter((id) => Array.isArray(r.sports) && r.sports.includes(id));
  const sports = listed.length ? listed : DEFAULT_SETTINGS.sports;
  const flags = Object.fromEntries(FLAGS.map((k) => [k, typeof r[k] === 'boolean' ? r[k] : DEFAULT_SETTINGS[k]]));
  return {
    default_sport: sports.includes(r.default_sport) ? r.default_sport : sports[0],
    sports, ...flags,
    event_name: typeof r.event_name === 'string' ? r.event_name.trim().slice(0, 60) : '',
  };
}

const HEADERS = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' };
const web = (...a) => fetch(...a);

/** The live row, or null when it can't be read in time. */
export async function fetchSettings(fetcher = web, timeoutMs = 5000) {
  const read = (async () => {
    const r = await fetcher(`${SUPABASE_URL}/rest/v1/app_settings?id=eq.1&select=${Object.keys(DEFAULT_SETTINGS).join(',')}`, { headers: HEADERS, cache: 'no-store' });
    const rows = r.ok ? await r.json() : null;
    return Array.isArray(rows) && rows[0] ? normalizeSettings(rows[0]) : null;
  })().catch(() => null);
  return Promise.race([read, new Promise((done) => setTimeout(() => done(null), timeoutMs))]);
}

let current = DEFAULT_SETTINGS;
export const settings = () => current;

const safeStorage = () => { try { return window.localStorage; } catch { return { getItem: () => null, setItem: () => {}, removeItem: () => {} }; } };

/** Read once before the app starts. A slow or missing network falls back to this device's last copy, then the defaults. */
export async function loadSettings({ fetcher = web, storage = safeStorage(), timeoutMs = 1500 } = {}) {
  const live = await fetchSettings(fetcher, timeoutMs);
  let saved = null;
  try {
    if (live) storage.setItem(SETTINGS_KEY, JSON.stringify(live));
    else saved = JSON.parse(storage.getItem(SETTINGS_KEY) || 'null');
  } catch { /* storage blocked or damaged */ }
  current = live || (saved ? normalizeSettings(saved) : DEFAULT_SETTINGS);
  return current;
}

/** Kiosk only: pick up changes from the settings page while the start screen is up. */
export function watchSettings(flow, { fetcher = web, reload = () => location.reload(), canReach = siteReachable, everyMs = 60000 } = {}) {
  const started = JSON.stringify(current);
  const t = setInterval(async () => {
    if (flow.step !== 'attract') return;
    const live = await fetchSettings(fetcher);
    if (!live || JSON.stringify(live) === started || !(await canReach())) return;
    if (flow.step === 'attract') reload(); // someone may have started while we were checking
  }, everyMs);
  return () => clearInterval(t);
}

/** Calls to the passcode-protected functions. Each answers with a word: ok, wrong, locked, unset, invalid... or offline. */
async function call(name, args, fetcher) {
  try {
    const r = await fetcher(`${SUPABASE_URL}/rest/v1/rpc/${name}`, { method: 'POST', headers: HEADERS, body: JSON.stringify(args) });
    return r.ok ? await r.json() : 'offline';
  } catch { return 'offline'; }
}
export const signIn = (passcode, fetcher = web) => call('admin_sign_in', { passcode }, fetcher);
/** Totals for the settings page, or null when they can't be read. */
export const fetchCounts = async (passcode, fetcher = web) => { const r = await call('admin_counts', { passcode }, fetcher); return r && r.status === 'ok' ? r : null; };
export const setPasscode = (code, passcode, fetcher = web) => call('admin_setup', { setup_code: code, new_passcode: passcode }, fetcher);
export const saveSettings = (passcode, s, fetcher = web) => call('admin_save', { passcode, s: normalizeSettings(s) }, fetcher);
