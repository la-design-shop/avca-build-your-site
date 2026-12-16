// Integration points filled in by later tasks (leads, share link, QR, kiosk idle).
export const hooks = {
  validate: () => ({ ok: true, errors: {} }),
  submit: async () => 'sent',
  shareUrl: () => `${location.origin}/view.html`,
  qr: () => '',
  idle: () => () => {},
  flush: () => {},
};
