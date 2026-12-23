import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { encodeDesign } from './share.js';
import { isLogoValue } from './logo.js';
import { LOGO_CREST, MARKS } from './crest.js';
import { TEMPLATE_META } from './templates/index.js';

// Lead questions, worded as on the booth and phone mockups.
export const ROLES = ['Club director', 'Admin or registrar', 'Coach', 'Board member', 'Parent volunteer'];
export const SIZES = ['Under 100 athletes', '100 to 300', '300 to 1,000', '1,000+'];
export const PLATFORMS = ['LeagueApps', 'SportsEngine', 'TeamSnap', 'PlayMetrics', 'Other', 'None yet'];
export const WEBSITES = ['Happy with it', 'Needs a refresh', "We don't have one"];
export const TIMINGS = ['Before next season', 'In the next 6 months', 'Just looking'];

// Column order of the Leads tab in the Google Sheet.
export const SHEET_COLUMNS = ['Submitted (Central)', 'Name', 'Email', 'Role', 'Club', 'Club size', 'Registers with', 'Website today', 'Launch timing', 'Wants demo', 'Built on', 'Style', 'Main color', 'Accent color', 'Mark', 'Sport', 'Uploaded logo', 'Site link', 'Source', 'Lead ID'];

const pick = (v, list) => (list.includes(v) ? v : null);

/** Optional override for where rows go (the hosted test build writes to the Google Sheet). */
let transport = null;
export function setTransport(fn) { transport = typeof fn === 'function' ? fn : null; }

const central = (iso) => {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day} ${p.hour === '24' ? '00' : p.hour}:${p.minute}`;
  } catch { return iso; }
};

/** One Leads-tab row for a lead row and the design it was built with. */
export function sheetRow(row, design, siteUrl, source) {
  const mark = design.crest === LOGO_CREST ? 'Uploaded logo' : (MARKS[design.crest] || MARKS[0]).label;
  return [
    central(row.created_at || new Date().toISOString()), row.name || '', row.email || '', row.role || '', row.club || '',
    row.club_size || '', row.platform || '', row.website_today || '', row.timing || '',
    row.wants_demo ? 'Yes' : 'No', row.mode === 'phone' ? 'Phone' : 'Booth',
    (TEMPLATE_META[design.style] || {}).label || design.style, design.primary, design.secondary, mark, design.sport,
    row.logo ? 'Yes' : 'No', siteUrl || '', source || '', row.lead_ref || row.client_id || '',
  ];
}

export const QUEUE_KEY = 'avca_lead_queue_v1';
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function validateLead(l) {
  const errors = {};
  if (!String(l.name || '').trim()) errors.name = 'Add your name so we know who to follow up with.';
  if (!EMAIL.test(String(l.email || '').trim())) errors.email = 'That email looks off. Check it and try again.';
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

/** Send one row: to the override transport if set, else POST to Supabase. Returns 'sent' | 'retry'. */
async function post(row) {
  if (transport) { try { return (await transport(row)) === 'sent' ? 'sent' : 'retry'; } catch { return 'retry'; } }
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

export function buildRow(lead, design, mode, stage, ids = {}) {
  return {
    client_id: ids.clientId,
    name: String(lead.name || '').trim().slice(0, 120),
    club: (String(lead.club || '').trim() || String(design.name || '').trim() || 'Not given').slice(0, 120),
    email: String(lead.email || '').trim().slice(0, 254),
    role: pick(lead.role, ROLES),
    club_size: pick(lead.size, SIZES),
    platform: pick(lead.platform, PLATFORMS),
    website_today: pick(lead.websiteToday, WEBSITES),
    timing: pick(lead.timing, TIMINGS),
    wants_demo: Boolean(lead.wantsDemo),
    mode,
    stage,
    lead_ref: ids.ref || null,
    source: lead.source || null, // which kind of link they came from (source.js)
    campaign: lead.campaign || null,
    design: encodeDesign(design),
    logo: design.crest === LOGO_CREST && isLogoValue(design.logo) ? design.logo : null, // data URL, or the stored logo's id
    user_agent: (globalThis.navigator?.userAgent || '').slice(0, 400),
  };
}

async function deliver(row) {
  if (await post(row) === 'sent') return 'sent';
  const q = readQueue();
  if (!q.some((r) => r.client_id === row.client_id)) { q.push(row); writeQueue(q); }
  return 'queued';
}

/** stage: 'full' (booth form), or 'contact' (phone step 1, followed by submitDetails). */
export async function submitLead(lead, design, mode, stage = 'full') {
  if (lead.website) return 'spam';
  return deliver(buildRow(lead, design, mode, stage, { clientId: lead.clientId || uuid() }));
}

/** Phone step 2: the optional answers, linked to the contact row by lead_ref. */
export async function submitDetails(lead, design, mode) {
  if (lead.website) return 'spam';
  return deliver(buildRow(lead, design, mode, 'details', { clientId: uuid(), ref: lead.clientId }));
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
