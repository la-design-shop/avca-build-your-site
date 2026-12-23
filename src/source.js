/**
 * What a link is for: ?for=sales, ?for=event or ?for=marketing, with an optional &campaign=spring-email.
 * It labels the leads and counts, and decides whether the site asks for contact details.
 * 'shared' is someone who came from "Build your own" on a finished site.
 */
export const SOURCES = ['sales', 'event', 'marketing', 'shared'];
const ASKS = { sales: false, event: true, marketing: true };

export const campaignSlug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 40).replace(/-+$/, '');

/** A kiosk is always at an event. A plain link has no source. An event's leads carry the event's name unless the link says otherwise. */
export function readSource(search = '', { kiosk = false, eventName = '' } = {}) {
  const q = new URLSearchParams(search);
  const kind = SOURCES.includes(q.get('for')) ? q.get('for') : kiosk ? 'event' : '';
  const campaign = campaignSlug(q.get('campaign')) || (kind === 'event' ? campaignSlug(eventName) : '');
  return { kind, campaign };
}

/** Sales links never ask, event and marketing links always do, everything else follows the settings page. */
export const asksForContact = (kind, setting) => (kind in ASKS ? ASKS[kind] : setting);

/** Add the link type to an address, keeping whatever else it carries. */
export function withSource(url, { kind = '', campaign = '' } = {}) {
  const u = new URL(url);
  if (kind) u.searchParams.set('for', kind); else u.searchParams.delete('for');
  if (campaignSlug(campaign)) u.searchParams.set('campaign', campaignSlug(campaign)); else u.searchParams.delete('campaign');
  return u.href;
}
