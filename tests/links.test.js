import { describe, it, expect, vi } from 'vitest';
import { makeShortLink, slugFrom, openShortLink } from '../src/links.js';
import { encodeDesign } from '../src/share.js';
import { renderView } from '../src/view.js';

const d = { style: 'tnba', name: 'Longwood Lancers', est: '', sport: 'soccer', primary: '#0B2545', secondary: '#F2B705', crest: 1 };
const says = (body, ok = true) => vi.fn(async () => ({ ok, json: async () => body }));

describe('short links', () => {
  it('stores the design and returns a short address', async () => {
    const f = says('longwood-lancers-k7f2');
    const url = await makeShortLink(d, { fetcher: f, host: 'https://s.test' });
    expect(url).toBe('https://s.test/longwood-lancers-k7f2');
    expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ design: encodeDesign(d), club: 'Longwood Lancers' });
  });
  it('gives null when the server is down, slow or answers oddly, so the long link is used', async () => {
    expect(await makeShortLink(d, { fetcher: says(null) })).toBe(null);
    expect(await makeShortLink(d, { fetcher: says({}, false) })).toBe(null);
    expect(await makeShortLink(d, { fetcher: says('../evil') })).toBe(null);
    expect(await makeShortLink(d, { fetcher: () => new Promise(() => {}), timeoutMs: 10 })).toBe(null);
  });
  it('reads the code from the address, never from normal pages', () => {
    expect(slugFrom({ pathname: '/longwood-lancers-k7f2' })).toBe('longwood-lancers-k7f2');
    expect(slugFrom({ pathname: '/Longwood-Lancers-K7F2/' })).toBe('longwood-lancers-k7f2');
    expect(slugFrom({ pathname: '/view.html', search: '?s=lone-star-ab23' })).toBe('lone-star-ab23');
    ['/', '/view.html', '/settings', '/a/b-c'].forEach((pathname) => expect(slugFrom({ pathname }), pathname).toBe(null));
  });
  it('opens to the same site the long link shows', async () => {
    const code = await openShortLink('longwood-lancers-k7f2', { fetcher: says(encodeDesign(d)) });
    expect(renderView(`#d=${code}`)).toContain('Longwood');
    expect(await openShortLink('no-such-link', { fetcher: says(null) })).toBe('');
    await expect(openShortLink('x-y', { fetcher: says(null, false) })).rejects.toThrow();
  });
});
