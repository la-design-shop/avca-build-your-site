import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { encodeDesign } from './share.js';
import { isLogoValue, isLogoId } from './logo.js';
import { LOGO_CREST } from './crest.js';

export const QUEUE_KEY = 'avca_lead_queue_v1';
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function validateLead(l) {
  const errors = {};
  if (!String(l.name || '').trim()) errors.name = 'Add your name so we know who to follow up with.';
  if (!EMAIL.test(String(l.email || '').trim())) errors.email = 'That email looks off. Check it and try again.';
  if (!String(l.club || '').trim()) errors.club = 'Add your club name.';
  return { ok: Object.keys(errors).length === 0, errors };
}

function readQueue() {
  try { const q = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]'); return Array.isArray(q) ? q : []; } catch { return []; }
}
function writeQueue(q) {
  try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch { /* storage full or blocked: lead stays in memory for this page */ }
}

const uuid = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16); }));

/** POST one row. Returns 'sent' | 'retry'. */
async function post(row) {
  try {
    const body = JSON.stringify(row);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body,
      keepalive: body.length < 60000, // browsers cap keepalive bodies at 64 KB; a logo can push past that
    });
    if (res.ok || res.status === 409) return 'sent'; // 409: this client_id is already stored
    return 'retry';
  } catch {
    return 'retry';
  }
}

export async function submitLead(lead, design, mode) {
  if (lead.website) return 'spam';
  const row = {
    client_id: lead.clientId || uuid(),
    name: String(lead.name).trim().slice(0, 120),
    club: String(lead.club).trim().slice(0, 120),
    email: String(lead.email).trim().slice(0, 254),
    platform: String(lead.platform || '').slice(0, 40) || null,
    wants_demo: Boolean(lead.wantsDemo),
    mode,
    design: encodeDesign(design),
    logo: design.crest === LOGO_CREST && isLogoValue(design.logo) && !isLogoId(design.logo) ? design.logo : null,
    user_agent: (globalThis.navigator?.userAgent || '').slice(0, 400),
  };
  if (await post(row) === 'sent') return 'sent';
  const q = readQueue();
  if (!q.some((r) => r.client_id === row.client_id)) { q.push(row); writeQueue(q); }
  return 'queued';
}

export async function flushQueue() {
  const q = readQueue();
  if (!q.length) return 0;
  const keep = [];
  let sent = 0;
  for (const row of q) {
    if (await post(row) === 'sent') sent += 1; else keep.push(row);
  }
  writeQueue(keep);
  return sent;
}

export const pendingCount = () => readQueue().length;
