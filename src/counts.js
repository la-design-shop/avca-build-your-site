import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

/** Simple usage counts (supabase/010_link_types_and_counts.sql). No personal data, and a failed count never matters to the visitor. */
const web = (...a) => fetch(...a);
const send = async (name, args, fetcher) => {
  try {
    await fetcher(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST', body: JSON.stringify(args), keepalive: true,
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
    });
  } catch { /* offline */ }
};
export const countBuilt = (kind, sport, fetcher = web) => send('count_built', { link_source: kind, link_sport: sport }, fetcher);

const seenStore = () => { try { return window.sessionStorage; } catch { return null; } };
/** Once per tab, so a reload isn't a second visit. */
export function countOpen(slug, { fetcher = web, storage = seenStore(), own = false } = {}) {
  const key = `ds:seen:${slug}`;
  try { if (storage.getItem(key)) return null; storage.setItem(key, '1'); } catch { /* storage blocked: count it */ }
  return own ? null : send('count_open', { link: slug }, fetcher);
}

/** Totals by link type or by sport: [{ key, built, opened, lead }]. `span` is 'recent' (30 days) or 'total'. */
export function tally(rows, by, span, keys) {
  return keys.map((key) => {
    const sum = (event) => rows.filter((r) => r.event === event && (r[by] || '') === key).reduce((n, r) => n + (Number(r[span]) || 0), 0);
    return { key, built: sum('built'), opened: sum('opened'), lead: sum('lead') };
  });
}
