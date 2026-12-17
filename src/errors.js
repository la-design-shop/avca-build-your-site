import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const ALIVE = 'avca:alive';
const MAX_PER_PAGE = 10;
const cut = (v, n) => (v == null ? null : String(v).slice(0, n));
const uuid = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16); }));

/** Default transport: one small insert into public.client_errors (anon may insert only). */
export function sendError(row) {
  fetch(`${SUPABASE_URL}/rest/v1/client_errors`, {
    method: 'POST',
    keepalive: true,
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  }).catch(() => {});
}

/**
 * Report uncaught errors and promise rejections from visitors' phones and the kiosk, at most 10 per page
 * and each message once. Also reports a "crash-reload": iPhone Safari kills a tab that runs out of memory
 * and reloads it, which no error handler can catch, so each load marks itself alive in sessionStorage
 * (which survives that reload) and clears the mark on a clean close.
 */
export function startErrorReporting({ mode, getStep, send = sendError, storage = safeSession(), target = window } = {}) {
  const session = uuid();
  const seen = new Set();
  let count = 0;
  const base = () => ({ mode, step: cut(getStep(), 20), page: cut(location.pathname + location.search, 300), user_agent: cut(navigator.userAgent, 400), session });
  const report = (kind, message, source, stack, extra = {}) => {
    const key = `${kind}|${message}`;
    if (seen.has(key) || count >= MAX_PER_PAGE) return;
    seen.add(key); count += 1;
    try { send({ ...base(), kind, message: cut(message, 500), source: cut(source, 300), stack: cut(stack, 2000), ...extra }); } catch { /* reporting must never break the page */ }
  };

  try {
    const prev = storage.getItem(ALIVE);
    if (prev) {
      const p = JSON.parse(prev) || {};
      // the step the visitor was on when the tab died, not the start screen it reloads to
      report('crash-reload', 'Page reloaded without a clean close (likely a browser tab crash)', null, null, { step: cut(p.step, 20) });
    }
  } catch { /* storage blocked */ }

  const mark = () => { try { storage.setItem(ALIVE, JSON.stringify({ step: getStep(), session })); } catch { /* storage blocked */ } };
  const onError = (e) => report('error', e.message || 'Unknown error', e.filename ? `${e.filename}:${e.lineno || 0}:${e.colno || 0}` : null, e.error && e.error.stack);
  const onRejection = (e) => { const r = e.reason; report('rejection', (r && r.message) || String(r), null, r && r.stack); };
  const onHide = () => { try { storage.removeItem(ALIVE); } catch { /* storage blocked */ } };
  const onShow = () => mark();
  const tick = setInterval(mark, 2000);
  mark();
  target.addEventListener('error', onError);
  target.addEventListener('unhandledrejection', onRejection);
  target.addEventListener('pagehide', onHide);
  target.addEventListener('pageshow', onShow);
  return () => {
    clearInterval(tick);
    target.removeEventListener('error', onError);
    target.removeEventListener('unhandledrejection', onRejection);
    target.removeEventListener('pagehide', onHide);
    target.removeEventListener('pageshow', onShow);
  };
}

function safeSession() {
  try { const s = window.sessionStorage; s.setItem('avca:probe', '1'); s.removeItem('avca:probe'); return s; } catch {
    return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  }
}
