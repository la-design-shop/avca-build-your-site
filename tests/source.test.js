import { describe, it, expect, vi } from 'vitest';
import { readSource, asksForContact, withSource, campaignSlug } from '../src/source.js';
import { countBuilt, countOpen, tally } from '../src/counts.js';
import { phoneUrl } from '../src/admin.js';
import { makeShortLink } from '../src/links.js';
import { buildRow } from '../src/leads.js';
import { renderView } from '../src/view.js';
import { encodeDesign } from '../src/share.js';

const d = { style: 'tnba', name: 'A & B "Lancers"', est: '', sport: 'soccer', primary: '#0B2545', secondary: '#F2B705', crest: 1 };

describe('link types', () => {
  it('reads the type and campaign, and ignores unknown ones', () => {
    expect(readSource('?for=marketing&campaign=Spring Email!')).toEqual({ kind: 'marketing', campaign: 'spring-email' });
    expect(readSource('?for=junk')).toEqual({ kind: '', campaign: '' });
    expect(campaignSlug('x'.repeat(60))).toHaveLength(40);
  });
  it('treats a kiosk as an event and names the event on its leads', () => {
    expect(readSource('?mode=booth', { kiosk: true, eventName: 'ABCA 2027' })).toEqual({ kind: 'event', campaign: 'abca-2027' });
    expect(readSource('', { eventName: 'ABCA 2027' })).toEqual({ kind: '', campaign: '' });
  });
  it('sales never asks, events and marketing always ask, the rest follow the setting', () => {
    for (const on of [true, false]) {
      expect(asksForContact('sales', on)).toBe(false);
      expect(asksForContact('event', on)).toBe(true);
      expect(asksForContact('marketing', on)).toBe(true);
      expect(asksForContact('', on)).toBe(on);
      expect(asksForContact('shared', on)).toBe(on);
    }
  });
  it('rides along on the QR code and keeps the sport', () => {
    expect(withSource(phoneUrl('hockey', 'https://x.app/?mode=booth'), { kind: 'event', campaign: 'abca' })).toBe('https://x.app/?sport=hockey&for=event&campaign=abca#phone');
  });
  it('labels leads and short links', async () => {
    expect(buildRow({ source: 'event', campaign: 'abca' }, d, 'phone', 'full')).toMatchObject({ source: 'event', campaign: 'abca' });
    expect(buildRow({}, d, 'phone', 'full')).toMatchObject({ source: null, campaign: null });
    const f = vi.fn(async () => ({ ok: true, json: async () => 'a-b-k7f2' }));
    await makeShortLink(d, { fetcher: f, source: 'sales' });
    expect(JSON.parse(f.mock.calls[0][1].body).link_source).toBe('sales');
  });
});

describe('talk to us', () => {
  it('opens an email with the club name and link, safely escaped', () => {
    const box = document.createElement('div');
    box.innerHTML = renderView(`#d=${encodeDesign(d)}`, 'https://s.test/a-b-k7f2');
    const href = box.querySelector('#talk').getAttribute('href');
    expect(href).toMatch(/^mailto:events@leagueapps\.com\?subject=/);
    const q = new URLSearchParams(href.split('?')[1]);
    expect(q.get('subject')).toContain('A & B "Lancers"');
    expect(q.get('body')).toContain('https://s.test/a-b-k7f2');
    expect(box.querySelector('.vw-build').getAttribute('href')).toContain('for=shared');
  });
});

describe('counts', () => {
  it('counts an open once per tab and never the maker\'s own look', () => {
    const f = vi.fn(async () => ({})); const m = new Map();
    const storage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
    countOpen('a-b', { fetcher: f, storage }); countOpen('a-b', { fetcher: f, storage });
    expect(f).toHaveBeenCalledTimes(1);
    countOpen('c-d', { fetcher: f, storage, own: true }); countOpen('c-d', { fetcher: f, storage });
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('never throws when offline', async () => { await expect(countBuilt('sales', 'soccer', async () => { throw new Error('x'); })).resolves.toBeUndefined(); });
  it('adds up by link type and sport', () => {
    const rows = [{ event: 'built', source: 'sales', sport: 'soccer', recent: 2, total: 5 }, { event: 'built', source: 'sales', sport: 'hockey', recent: null, total: 1 }, { event: 'lead', source: '', sport: 'soccer', recent: 1, total: 1 }];
    expect(tally(rows, 'source', 'recent', ['sales', ''])).toEqual([{ key: 'sales', built: 2, opened: 0, lead: 0 }, { key: '', built: 0, opened: 0, lead: 1 }]);
    expect(tally(rows, 'sport', 'total', ['hockey'])[0].built).toBe(1);
  });
});
