import { describe, it, expect, vi, beforeEach } from 'vitest';
import { validateLead, submitLead, flushQueue, QUEUE_KEY } from '../src/leads.js';

const lead = { name: 'Pat Smith', club: 'Lone Star VBC', email: 'pat@lonestar.org', platform: 'TeamSnap', wantsDemo: true, website: '' };
const design = { style: 'nevada', name: 'Lone Star VBC', est: '', sport: 'volleyball', primary: '#0B2545', secondary: '#F2B705', crest: 0 };

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

describe('validateLead', () => {
  it('rejects a bad email', () => {
    const v = validateLead({ ...lead, email: 'pat@' });
    expect(v.ok).toBe(false);
    expect(v.errors.email).toBeTruthy();
  });
  it('requires a name, and takes the club from the design when none is typed', () => {
    expect(validateLead({ ...lead, name: ' ' }).ok).toBe(false);
    expect(validateLead({ ...lead, club: '' }).ok).toBe(true);
  });
  it('accepts a complete lead', () => {
    expect(validateLead(lead).ok).toBe(true);
  });
});

describe('submitLead', () => {
  it('drops honeypot submissions without calling the server', async () => {
    const f = vi.spyOn(globalThis, 'fetch');
    expect(await submitLead({ ...lead, website: 'http://spam' }, design, 'booth')).toBe('spam');
    expect(f).not.toHaveBeenCalled();
  });
  it('sends one POST with the lead fields', async () => {
    const f = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 201 }));
    expect(await submitLead(lead, design, 'booth')).toBe('sent');
    expect(f).toHaveBeenCalledTimes(1);
    const body = JSON.parse(f.mock.calls[0][1].body);
    expect(body).toMatchObject({ name: 'Pat Smith', email: 'pat@lonestar.org', club: 'Lone Star VBC', wants_demo: true, mode: 'booth' });
    expect(body.client_id).toMatch(/^[0-9a-f-]{36}$/);
  });
  it('queues the lead when the network fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
    expect(await submitLead(lead, design, 'booth')).toBe('queued');
    expect(JSON.parse(localStorage.getItem(QUEUE_KEY))).toHaveLength(1);
  });
  it('does not queue the same submission twice', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
    const same = { ...lead, clientId: '11111111-1111-4111-8111-111111111111' };
    await submitLead(same, design, 'booth');
    await submitLead(same, design, 'booth');
    expect(JSON.parse(localStorage.getItem(QUEUE_KEY))).toHaveLength(1);
  });
});

describe('flushQueue', () => {
  it('sends queued leads and empties the queue', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('offline'));
    await submitLead(lead, design, 'phone');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 201 }));
    expect(await flushQueue()).toBe(1);
    expect(JSON.parse(localStorage.getItem(QUEUE_KEY))).toEqual([]);
  });
  it('treats a 409 duplicate as already sent', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('offline'));
    await submitLead(lead, design, 'phone');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 409 }));
    expect(await flushQueue()).toBe(1);
    expect(JSON.parse(localStorage.getItem(QUEUE_KEY))).toEqual([]);
  });
  it('keeps leads the server rejects for a temporary reason', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('offline'));
    await submitLead(lead, design, 'phone');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 503 }));
    expect(await flushQueue()).toBe(0);
    expect(JSON.parse(localStorage.getItem(QUEUE_KEY))).toHaveLength(1);
  });
});
