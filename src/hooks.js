// Integration points used by app.js.
import { validateLead, submitLead, submitDetails, flushQueue } from './leads.js';
import { connectSheet } from './sheet-transport.js';

// Hosted test build: leads go to the Google Sheet through the viewer's connector.
if (typeof window !== 'undefined' && window.claude && typeof window.claude.use === 'function') connectSheet(window.claude);
import { shareUrl, qrSVG } from './view.js';
import { makeShortLink } from './links.js';
import { countBuilt } from './counts.js';
import { startIdleReset, startKioskHealth } from './kiosk.js';
import { prepareLogo } from './logo.js';

export const hooks = {
  validate: validateLead,
  submit: submitLead,
  prepareLogo: (design) => prepareLogo(design),
  submitDetails,
  /** The link to hand out: short when the server answers, else the long one that always works. */
  shareUrl: async (design, source) => (await makeShortLink(design, { source })) || shareUrl(design),
  countBuilt,
  qr: (text) => qrSVG(text),
  idle: (flow, mode) => {
    if (mode !== 'booth') return () => {};
    const stopIdle = startIdleReset(flow, 60000, document, { reveal: 180000 });
    const stopHealth = startKioskHealth(flow);
    return () => { stopIdle(); stopHealth(); };
  },
  flush: () => {
    flushQueue();
    window.addEventListener('online', () => flushQueue());
    setInterval(() => { if (navigator.onLine !== false) flushQueue(); }, 30000);
  },
};
