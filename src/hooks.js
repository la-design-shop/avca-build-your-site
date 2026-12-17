// Integration points used by app.js.
import { validateLead, submitLead, flushQueue } from './leads.js';
import { shareUrl, qrSVG } from './view.js';
import { startIdleReset } from './kiosk.js';

export const hooks = {
  validate: validateLead,
  submit: submitLead,
  shareUrl: (design) => shareUrl(design),
  qr: (text) => qrSVG(text),
  idle: (flow, mode) => (mode === 'booth' ? startIdleReset(flow, 60000, document, { reveal: 180000 }) : () => {}),
  flush: () => {
    flushQueue();
    window.addEventListener('online', () => flushQueue());
    setInterval(() => { if (navigator.onLine !== false) flushQueue(); }, 30000);
  },
};
