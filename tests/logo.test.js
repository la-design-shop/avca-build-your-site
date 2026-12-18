import { describe, it, expect, vi, beforeEach } from 'vitest';
import { normalizeDesign } from '../src/state.js';
import { encodeDesign, decodeDesign } from '../src/share.js';
import { renderHome } from '../src/templates/index.js';
import { LOGO_CREST } from '../src/crest.js';
import { STYLES } from '../src/state.js';
import { fitBox, LOGO_TYPES, logoSrc } from '../src/logo.js';
import { submitLead } from '../src/leads.js';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const ID = '3f2b8c1e-9a4d-4e2f-8b7c-1d2e3f4a5b6c';
const base = { style: 'nevada', name: 'Lone Star VBC', est: '', sport: 'volleyball', primary: '#0B2545', secondary: '#F2B705' };

describe('logo in the design', () => {
  it('keeps an uploaded PNG data URL and selects it as the crest', () => {
    const d = normalizeDesign({ ...base, crest: LOGO_CREST, logo: PNG });
    expect(d.logo).toBe(PNG);
    expect(d.crest).toBe(LOGO_CREST);
  });
  it('rejects anything that is not a png/webp data URL or a stored logo id', () => {
    for (const bad of ['javascript:alert(1)', 'data:image/svg+xml;base64,PHN2Zz4=', 'https://evil.example/x.png', `data:image/png;base64,${'A'.repeat(400000)}`]) {
      expect(normalizeDesign({ ...base, crest: LOGO_CREST, logo: bad }).logo).toBe('');
    }
  });
  it('falls back to crest 0 when "your logo" is picked without a logo', () => {
    expect(normalizeDesign({ ...base, crest: LOGO_CREST, logo: '' }).crest).toBe(0);
  });
  it('accepts a stored logo id', () => {
    expect(normalizeDesign({ ...base, crest: LOGO_CREST, logo: ID }).logo).toBe(ID);
  });
});

describe('logo in share links', () => {
  it('carries a stored logo id but never a data URL', () => {
    expect(decodeDesign(encodeDesign({ ...base, crest: LOGO_CREST, logo: ID })).logo).toBe(ID);
    const d = decodeDesign(encodeDesign({ ...base, crest: LOGO_CREST, logo: PNG }));
    expect(d.logo).toBe('');
    expect(d.crest).toBe(0);
    expect(encodeDesign({ ...base, crest: LOGO_CREST, logo: PNG }).length).toBeLessThan(200);
  });
  it('still reads links made before logos existed', () => {
    const old = Buffer.from(JSON.stringify(['bolts', 'Lone Star VBC', '', 'volleyball', '#0B3D91', '#F5B700', 1])).toString('base64url');
    expect(decodeDesign(old).crest).toBe(1);
  });
});

describe('logo on the homepage', () => {
  it('replaces the crest with the uploaded logo in every style', () => {
    for (const style of STYLES) {
      const html = renderHome({ ...base, style, crest: LOGO_CREST, logo: PNG });
      expect(html).toContain(`<img src="${PNG}"`);
      expect(html).toContain('alt="Lone Star VBC logo"');
    }
  });
  it('points stored logos at the storage bucket', () => {
    expect(logoSrc(ID)).toMatch(new RegExp(`/logos/${ID}\\.png$`));
  });
});

describe('logo processing helpers', () => {
  it('fits a box inside the max side without upscaling', () => {
    expect(fitBox(2000, 1000, 320)).toEqual({ w: 320, h: 160 });
    expect(fitBox(100, 300, 320)).toEqual({ w: 100, h: 300 });
  });
  it('accepts the common logo file types', () => {
    for (const t of ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']) expect(LOGO_TYPES).toContain(t);
  });
});

describe('logo with the lead', () => {
  beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });
  it('sends the logo in the lead row without keepalive when the body is large', async () => {
    const f = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 201 });
    const big = `data:image/png;base64,${'A'.repeat(90000)}`;
    await submitLead({ name: 'Pat', club: 'Lone Star VBC', email: 'pat@x.org' }, { ...base, crest: LOGO_CREST, logo: big }, 'phone');
    const [, init] = f.mock.calls.find(([u]) => String(u).includes('/rest/v1/leads'));
    expect(JSON.parse(init.body).logo).toBe(big);
    expect(init.keepalive).toBe(false);
  });
});

import { prepareLogo } from '../src/logo.js';
import { LOGO_CREST } from '../src/crest.js';
describe('prepareLogo (logo rides on the take-home link)', () => {
  const png = 'data:image/png;base64,iVBORw0KGgo=';
  const d = { style: 'nevada', name: 'Lone Star VBC', est: '', sport: 'volleyball', primary: '#0B2545', secondary: '#F2B705', crest: LOGO_CREST, logo: png };
  it('stores an uploaded logo and swaps in its id', async () => {
    const store = async (url, id) => id;
    const out = await prepareLogo(d, store);
    expect(out.logo).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
  it('keeps the design as is when storing fails, so the lead still goes out', async () => {
    const fail = { ...d, logo: 'data:image/png;base64,FAIL=' };
    const out = await prepareLogo(fail, async () => null);
    expect(out.logo).toBe(fail.logo);
  });
  it('gives up after the time limit instead of holding the visitor', async () => {
    vi.useFakeTimers();
    const hang = { ...d, logo: 'data:image/png;base64,HANG=' };
    const p = prepareLogo(hang, () => new Promise(() => {}), 4000);
    vi.advanceTimersByTime(4001);
    const out = await p;
    expect(out.logo).toBe(hang.logo);
    vi.useRealTimers();
  });
  it('does nothing when the logo is not the chosen mark', async () => {
    const store = vi.fn(async (u, id) => id);
    const out = await prepareLogo({ ...d, crest: 3 }, store);
    expect(store).not.toHaveBeenCalled();
    expect(out.crest).toBe(3);
  });
});

import { beginLogoStore } from '../src/logo.js';
describe('logo upload starts when the logo is picked', () => {
  const png2 = 'data:image/png;base64,AAAAstarted=';
  const d2 = { style: 'nevada', name: 'High Line', est: '', sport: 'volleyball', primary: '#0B2545', secondary: '#F2B705', crest: LOGO_CREST, logo: png2 };
  it('reuses the upload started at pick time instead of uploading again', async () => {
    let calls = 0; let finish;
    const store = (url, id) => { calls += 1; return new Promise((r) => { finish = () => r(id); }); };
    beginLogoStore(png2, store);
    await Promise.resolve(); await Promise.resolve();
    finish();
    const out = await prepareLogo(d2, store);
    expect(calls).toBe(1);
    expect(out.logo).toMatch(/^[0-9a-f-]{36}$/);
  });
  it('a slow upload started early still lands on the lead when it finishes before send', async () => {
    vi.useFakeTimers();
    const png3 = 'data:image/png;base64,AAAAslow=';
    const store = (url, id) => new Promise((r) => setTimeout(() => r(id), 9000));
    beginLogoStore(png3, store);
    await vi.advanceTimersByTimeAsync(60000); // a minute of picking colors before hitting send
    const out = await prepareLogo({ ...d2, logo: png3 }, store);
    expect(out.logo).toMatch(/^[0-9a-f-]{36}$/);
    vi.useRealTimers();
  });
});
