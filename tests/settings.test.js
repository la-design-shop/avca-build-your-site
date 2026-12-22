import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DEFAULT_SETTINGS, normalizeSettings, loadSettings, settings, watchSettings, saveSettings, signIn, setPasscode, SETTINGS_KEY, isStaffDevice, setStaffDevice } from '../src/settings.js';
import { createFlow, isKiosk } from '../src/flow.js';
import { getSport, sportIsFixed, SPORT_KEY } from '../src/admin.js';

const store = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const answer = (body, ok = true) => vi.fn(async () => ({ ok, json: async () => body }));
const row = { default_sport: 'soccer', sports: ['soccer', 'lacrosse'], choose_sport: false, lead_form: false, sheet_sync: true, follow_up_email: false, event_name: 'Demo Day' };

describe('settings', () => {
  it('reads the live row and remembers it on the device', async () => {
    const s = store();
    expect(await loadSettings({ fetcher: answer([row]), storage: s })).toMatchObject(row);
    expect(settings()).toMatchObject(row);
    expect(JSON.parse(s.getItem(SETTINGS_KEY))).toMatchObject(row);
  });
  it('falls back to the remembered copy, then to defaults, when offline or slow', async () => {
    const down = vi.fn(async () => { throw new Error('offline'); });
    expect((await loadSettings({ fetcher: down, storage: store({ [SETTINGS_KEY]: JSON.stringify(row) }) })).default_sport).toBe('soccer');
    expect(await loadSettings({ fetcher: down, storage: store() })).toEqual(DEFAULT_SETTINGS);
    expect(await loadSettings({ fetcher: () => new Promise(() => {}), storage: store(), timeoutMs: 20 })).toEqual(DEFAULT_SETTINGS);
    expect(await loadSettings({ fetcher: answer({ message: 'nope' }, false), storage: store() })).toEqual(DEFAULT_SETTINGS);
  });
  it('survives junk: unknown sports are dropped and the default is always one that is offered', () => {
    expect(normalizeSettings({ sports: ['curling', 'hockey'], default_sport: 'curling' })).toMatchObject({ sports: ['hockey'], default_sport: 'hockey' });
    expect(normalizeSettings({ sports: [], lead_form: 'no' })).toMatchObject({ sports: DEFAULT_SETTINGS.sports, lead_form: true });
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });
  it('never emails unless the row says so', () => { expect(DEFAULT_SETTINGS.follow_up_email).toBe(false); });
  it('a kiosk on the start screen reloads when settings change, and never mid-build', async () => {
    vi.useFakeTimers();
    await loadSettings({ fetcher: answer([row]), storage: store() });
    const flow = createFlow(); const reload = vi.fn(); let now = row;
    const stop = watchSettings(flow, { fetcher: async () => ({ ok: true, json: async () => [now] }), reload, canReach: async () => true, everyMs: 1000 });
    await vi.advanceTimersByTimeAsync(1100); expect(reload).not.toHaveBeenCalled();
    now = { ...row, default_sport: 'lacrosse' }; flow.next();
    await vi.advanceTimersByTimeAsync(1100); expect(reload).not.toHaveBeenCalled();
    flow.reset();
    await vi.advanceTimersByTimeAsync(1100); expect(reload).toHaveBeenCalledTimes(1);
    stop(); vi.useRealTimers();
  });
  it('shows the gear only on devices where someone signed in', () => {
    const s = store();
    expect(isStaffDevice(s)).toBe(false);
    setStaffDevice(true, s); expect(isStaffDevice(s)).toBe(true);
    setStaffDevice(false, s); expect(isStaffDevice(s)).toBe(false);
    expect(isStaffDevice({ getItem() { throw new Error('blocked'); } })).toBe(false);
  });
  it('sends the passcode only in the request body', async () => {
    const f = answer('ok');
    expect(await signIn('secret-pass', f)).toBe('ok');
    expect(await saveSettings('secret-pass', row, f)).toBe('ok');
    expect(await setPasscode('code', 'secret-pass', f)).toBe('ok');
    f.mock.calls.forEach(([url, o]) => { expect(url).not.toContain('secret'); expect(o.body).toContain('secret-pass'); expect(o.method).toBe('POST'); });
    expect(await signIn('x', vi.fn(async () => { throw new Error('offline'); }))).toBe('offline');
  });
});

describe('what the settings change', () => {
  it('link, then device, then the settings page decides the sport', () => {
    expect(getSport('', store(), 'soccer')).toBe('soccer');
    expect(getSport('', store({ [SPORT_KEY]: 'hockey' }), 'soccer')).toBe('hockey');
    expect(getSport('?sport=lacrosse', store({ [SPORT_KEY]: 'hockey' }), 'soccer')).toBe('lacrosse');
    expect(sportIsFixed('', store())).toBe(false);
    expect(sportIsFixed('?sport=lacrosse', store())).toBe(true);
    expect(sportIsFixed('', store({ [SPORT_KEY]: 'hockey' }))).toBe(true);
  });
  it('skips the contact step both ways when the form is off', () => {
    const f = createFlow(() => {}, 'soccer', { leadForm: false });
    f.go('reveal'); f.next(); expect(f.step).toBe('done');
    f.back(); expect(f.step).toBe('reveal');
    const on = createFlow(); on.go('reveal'); on.next(); expect(on.step).toBe('lead');
  });
  it('a sport picked on your own device survives starting over; a visitor pick on the kiosk does not', () => {
    const own = createFlow(() => {}, 'volleyball'); own.setSport('soccer'); own.reset(); expect(own.design.sport).toBe('soccer');
    const booth = createFlow(() => {}, 'volleyball'); booth.set({ sport: 'soccer' }); booth.reset(); expect(booth.design.sport).toBe('volleyball');
  });
  it('only the kiosk link behaves like a kiosk, so a rep on a laptop keeps their work', () => {
    expect(isKiosk('booth', '?mode=booth')).toBe(true);
    expect(isKiosk('booth', '', '#booth')).toBe(true);
    expect(isKiosk('booth', '')).toBe(false);
    expect(isKiosk('phone', '?mode=booth')).toBe(false);
  });
});
