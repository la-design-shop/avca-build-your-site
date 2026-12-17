import { describe, it, expect, vi, beforeEach } from 'vitest';
import { submitLead, submitDetails, sheetRow, setTransport, ROLES, SIZES, PLATFORMS, WEBSITES, TIMINGS, SHEET_COLUMNS } from '../src/leads.js';

const design = { style: 'fountain', name: 'Riverview VBC', est: '', sport: 'volleyball', primary: '#C5050C', secondary: '#FFFFFF', crest: 11, logo: '' };
const lead = { clientId: '22222222-2222-4222-8222-222222222222', name: 'Pat Smith', email: 'pat@riverview.org', role: 'Club director', size: '100 to 300', platform: 'TeamSnap', websiteToday: 'Needs a refresh', timing: 'Before next season', wantsDemo: true, website: '' };

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); setTransport(null); });

describe('lead questions', () => {
  it('match the mockup choices', () => {
    expect(ROLES).toEqual(['Club director', 'Admin or registrar', 'Coach', 'Board member', 'Parent volunteer']);
    expect(SIZES).toEqual(['Under 100 athletes', '100 to 300', '300 to 1,000', '1,000+']);
    expect(PLATFORMS).toEqual(['LeagueApps', 'SportsEngine', 'TeamSnap', 'PlayMetrics', 'Other', 'None yet']);
    expect(WEBSITES).toEqual(['Happy with it', 'Needs a refresh', "We don't have one"]);
    expect(TIMINGS).toEqual(['Before next season', 'In the next 6 months', 'Just looking']);
  });
});

describe('lead rows', () => {
  it('sends every answer, and uses the design name when no club is typed', async () => {
    const f = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 201 }));
    expect(await submitLead(lead, design, 'booth')).toBe('sent');
    const body = JSON.parse(f.mock.calls[0][1].body);
    expect(body).toMatchObject({ club: 'Riverview VBC', role: 'Club director', club_size: '100 to 300', platform: 'TeamSnap', website_today: 'Needs a refresh', timing: 'Before next season', wants_demo: true, stage: 'full' });
  });
  it('links phone details to the contact row they finish', async () => {
    const f = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 201 }));
    await submitLead({ ...lead, size: '', platform: '' }, design, 'phone', 'contact');
    await submitDetails(lead, design, 'phone');
    const [a, b] = f.mock.calls.map((c) => JSON.parse(c[1].body));
    expect(a.stage).toBe('contact');
    expect(b.stage).toBe('details');
    expect(b.lead_ref).toBe(a.client_id);
    expect(b.client_id).not.toBe(a.client_id);
  });
  it('lays a row out in the sheet column order', () => {
    const row = sheetRow({ created_at: '2026-12-17T16:00:00Z', name: 'Pat', email: 'p@x.org', role: 'Coach', club: 'Riverview VBC', club_size: '1,000+', platform: 'Other', website_today: 'Happy with it', timing: 'Just looking', wants_demo: false, mode: 'phone', client_id: 'abc', logo: null }, design, 'https://x/view.html#d=1', 'Test build');
    expect(row).toHaveLength(SHEET_COLUMNS.length);
    expect(row[SHEET_COLUMNS.indexOf('Club size')]).toBe('1,000+');
    expect(row[SHEET_COLUMNS.indexOf('Wants demo')]).toBe('No');
    expect(row[SHEET_COLUMNS.indexOf('Style')]).toBe('Classic');
    expect(row[SHEET_COLUMNS.indexOf('Mark')]).toBe('Lion');
    expect(row[SHEET_COLUMNS.indexOf('Source')]).toBe('Test build');
  });
  it('can hand rows to another transport, such as a Google Sheet', async () => {
    const sent = [];
    setTransport(async (row) => { sent.push(row); return 'sent'; });
    const f = vi.spyOn(globalThis, 'fetch');
    expect(await submitLead(lead, design, 'booth')).toBe('sent');
    expect(sent).toHaveLength(1);
    expect(f).not.toHaveBeenCalled();
  });
});

import { buildRow } from '../src/leads.js';
describe('lead logo field', () => {
  it('sends the stored logo id once the logo is saved, so the lead still records it', () => {
    const id = '0b1e6a3c-2f4d-4a5b-9c6d-7e8f9a0b1c2d';
    const row = buildRow({ name: 'Pat', email: 'p@x.org' }, { ...design, crest: 99, logo: id }, 'booth', 'full');
    expect(row.logo).toBe(id);
  });
});
