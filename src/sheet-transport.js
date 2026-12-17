import { sheetRow, setTransport } from './leads.js';
import { decodeDesign } from './share.js';

/** The "AVCA 2026 Booth Leads" Google Sheet, Leads tab. */
export const SHEET_ID = '1dWCi1ZWRMmhhyb7QTIMVEtzAcbsXQdu84VPzBPGBJjo';
const SERVER = 'Google Sheets';

/**
 * On the hosted test build (a Claude artifact, which cannot reach Supabase), send each lead
 * straight to the Google Sheet through the viewer's Google Sheets connector.
 * Phone step 2 fills in the same row its contact step started.
 */
export function connectSheet(claude) {
  const ready = Promise.resolve(claude.use('mcp')).catch(() => null);
  const rowOf = new Map(); // contact client_id -> sheet row number
  setTransport(async (row) => {
    const mcp = await ready;
    if (!mcp) return 'retry';
    const design = decodeDesign(row.design) || {};
    if (row.stage === 'details' && rowOf.has(row.lead_ref)) {
      const n = rowOf.get(row.lead_ref);
      await mcp.callTool(SERVER, 'update_values', {
        spreadsheetId: SHEET_ID,
        range: `Leads!F${n}:J${n}`,
        values: [[row.club_size || '', row.platform || '', row.website_today || '', row.timing || '', row.wants_demo ? 'Yes' : 'No']],
      });
      return 'sent';
    }
    const res = await mcp.callTool(SERVER, 'append_values', {
      spreadsheetId: SHEET_ID,
      range: 'Leads!A1',
      values: [sheetRow({ ...row, created_at: new Date().toISOString() }, design, `view.html#d=${row.design}`, 'Test build')],
    });
    const m = /Leads!A(\d+)/.exec(JSON.stringify((res && res.payload) || res || {}));
    if (m) rowOf.set(row.client_id, Number(m[1]));
    return 'sent';
  });
}
