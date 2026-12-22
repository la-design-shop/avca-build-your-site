import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getSport, sportUrl, phoneUrl, applySport, armAdmin, SPORT_KEY } from '../src/admin.js';

const store = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

describe('which sport this device runs', () => {
  it('link first, then what an admin set on this device, then volleyball', () => {
    expect(getSport('?sport=hockey', store())).toBe('hockey');
    expect(getSport('?sport=volleyball', store({ [SPORT_KEY]: 'hockey' }))).toBe('volleyball');
    expect(getSport('?mode=booth', store({ [SPORT_KEY]: 'hockey' }))).toBe('hockey');
    expect(getSport('', store())).toBe('volleyball');
  });
  it('ignores unknown sports and blocked storage', () => {
    expect(getSport('?sport=constructor', store({ [SPORT_KEY]: '__proto__' }))).toBe('volleyball');
    expect(getSport('', { getItem() { throw new Error('blocked'); } })).toBe('volleyball');
  });
  it('builds the reload address and the phone link', () => {
    expect(sportUrl('hockey', 'https://x.app/?mode=booth&admin=1&sport=volleyball')).toBe('https://x.app/?mode=booth&sport=hockey');
    expect(phoneUrl('hockey', 'https://x.app/?mode=booth')).toBe('https://x.app/?sport=hockey#phone');
    expect(phoneUrl('hockey', 'https://x.app/view.html#d=abc')).toBe('https://x.app/?sport=hockey#phone');
  });
});

describe('applying a sport', () => {
  it('can go back to following the settings page', async () => {
    const s = store({ [SPORT_KEY]: 'hockey' }); s.removeItem = (k) => s.setItem(k, null); const go = vi.fn();
    expect(await applySport(null, { storage: s, href: 'https://x.app/?mode=booth&sport=hockey', canReach: async () => true, go })).toBe(true);
    expect(s.getItem(SPORT_KEY)).toBe(null);
    expect(go).toHaveBeenCalledWith('https://x.app/?mode=booth');
    expect(phoneUrl(null, 'https://x.app/?mode=booth')).toBe('https://x.app/#phone');
  });
  it('saves it and reloads into it', async () => {
    const s = store(); const go = vi.fn();
    expect(await applySport('hockey', { storage: s, href: 'https://x.app/?mode=booth', canReach: async () => true, go })).toBe(true);
    expect(s.getItem(SPORT_KEY)).toBe('hockey');
    expect(go).toHaveBeenCalledWith('https://x.app/?mode=booth&sport=hockey');
  });
  it('changes nothing when the site is unreachable, so the kiosk is never stranded', async () => {
    const s = store(); const go = vi.fn();
    expect(await applySport('hockey', { storage: s, href: 'https://x.app/', canReach: async () => false, go })).toBe(false);
    expect(s.getItem(SPORT_KEY)).toBe(null);
    expect(go).not.toHaveBeenCalled();
  });
});

describe('opening the admin panel', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const el = () => { const e = document.createElement('div'); document.body.append(e); return e; };
  it('needs a two second hold on the logo; a tap passes through as normal', () => {
    const e = el(); const open = vi.fn(); const outer = vi.fn(); document.body.addEventListener('click', outer);
    armAdmin(e, open);
    e.dispatchEvent(new Event('pointerdown', { bubbles: true })); vi.advanceTimersByTime(300);
    e.dispatchEvent(new Event('pointerup', { bubbles: true })); e.click();
    vi.advanceTimersByTime(3000);
    expect(open).not.toHaveBeenCalled(); expect(outer).toHaveBeenCalledTimes(1);
    e.dispatchEvent(new Event('pointerdown', { bubbles: true })); vi.advanceTimersByTime(2000);
    expect(open).toHaveBeenCalledTimes(1);
    e.dispatchEvent(new Event('pointerup', { bubbles: true })); e.click();
    expect(outer).toHaveBeenCalledTimes(1); // the release after a hold doesn't start a build
    document.body.removeEventListener('click', outer);
  });
});
