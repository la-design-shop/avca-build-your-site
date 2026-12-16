// Integration points used by app.js.
import { validateLead, submitLead, flushQueue } from './leads.js';

export const hooks = {
  validate: validateLead,
  submit: submitLead,
  shareUrl: () => `${location.origin}/view.html`,
  qr: () => '',
  idle: () => () => {},
  flush: () => {
    flushQueue();
    window.addEventListener('online', () => flushQueue());
    setInterval(() => { if (navigator.onLine !== false) flushQueue(); }, 30000);
  },
};
