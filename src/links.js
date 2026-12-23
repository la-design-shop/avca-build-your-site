import { SUPABASE_URL, SUPABASE_KEY, SHORT_HOST } from './config.js';
import { encodeDesign } from './share.js';

/**
 * Short share links (supabase/009_short_links.sql): la-clubsites.vercel.app/longwood-lancers-k7f2.
 * The long view.html#d=... links carry the whole design, need no database and keep working; they are the fallback.
 */
const web = (...a) => fetch(...a);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;

async function call(name, args, fetcher, timeoutMs) {
  const ask = (async () => {
    const r = await fetcher(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST', body: JSON.stringify(args),
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
    });
    if (!r.ok) throw new Error(`${name} ${r.status}`);
    return r.json();
  })();
  return Promise.race([ask, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), timeoutMs))]);
}

/** The short link for a design, or null when it can't be made in time (use the long one then). */
export async function makeShortLink(design, { fetcher = web, timeoutMs = 3000, host = SHORT_HOST, source = '' } = {}) {
  try {
    const slug = await call('make_link', { design: encodeDesign(design), club: design.name, ...(source ? { link_source: source } : {}) }, fetcher, timeoutMs);
    return typeof slug === 'string' && SLUG.test(slug) ? `${host}/${slug}` : null;
  } catch { return null; }
}

/** The short code in a page address, or null: /longwood-lancers-k7f2 (or view.html?s=... where there are no rewrites). */
export function slugFrom({ pathname = '', search = '' }) {
  const s = (new URLSearchParams(search).get('s') || pathname.replace(/^\/|\/$/g, '')).toLowerCase();
  return SLUG.test(s) ? s : null;
}

/** The design behind a short code: its encoded text, '' when there is no such link. Throws when offline. */
export const openShortLink = async (slug, { fetcher = web, timeoutMs = 8000 } = {}) => (await call('open_link', { link: slug }, fetcher, timeoutMs)) || '';
