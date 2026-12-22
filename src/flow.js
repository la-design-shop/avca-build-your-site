import { DEFAULT_DESIGN, normalizeDesign } from './state.js';

export const STEPS = ['attract', 'style', 'name', 'colors', 'crest', 'reveal', 'lead', 'done'];

/** Which part of the preview each step zooms to (Nike By You "camera"). */
export const CAMERA = {
  attract: { zone: 'page' },
  style: { zone: 'page' },
  name: { zone: 'hero' },
  colors: { zone: 'page' },
  crest: { zone: 'nav' },
  reveal: { zone: 'page' },
  lead: { zone: 'page' },
  done: { zone: 'page' },
};

const EMPTY_LEAD = { name: '', email: '', club: '', role: '', size: '', platform: '', websiteToday: '', timing: '', wantsDemo: true, website: '' };

/** `sport` is set for the whole device (see admin.js), so it survives the reset between visitors. */
export function createFlow(onChange = () => {}, sport = DEFAULT_DESIGN.sport, { leadForm = true } = {}) {
  const steps = leadForm ? STEPS : STEPS.filter((s) => s !== 'lead');
  let i = 0;
  let base = sport;
  const fresh = () => normalizeDesign({ ...DEFAULT_DESIGN, sport: base });
  let design = fresh();
  let lead = { ...EMPTY_LEAD };
  const emit = () => onChange(api);
  const canLeave = () => steps[i] !== 'name' || design.name.trim().length > 0;

  const api = {
    get step() { return steps[i]; },
    get index() { return i; },
    get design() { return design; },
    get lead() { return lead; },
    next() { if (i < steps.length - 1 && canLeave()) { i += 1; emit(); } },
    back() { if (i > 0) { i -= 1; emit(); } },
    go(step) { const k = steps.indexOf(step); if (k >= 0) { i = k; emit(); } },
    set(patch) { design = normalizeDesign({ ...design, ...patch }); emit(); },
    /** Switch sport and keep it through a reset (a person's own device; the kiosk goes back to its set sport). */
    setSport(id) { base = id; api.set({ sport: id }); },
    setLead(patch) { lead = { ...lead, ...patch }; },
    reset() { i = 0; design = fresh(); lead = { ...EMPTY_LEAD }; emit(); },
  };
  return api;
}

/** Kiosk behavior (fullscreen, reset when idle, self-reload) needs the kiosk link. A laptop on the plain link is a normal page. */
export const isKiosk = (mode, search = '', hash = '') => mode === 'booth'
  && (new URLSearchParams(search).get('mode') === 'booth' || hash === '#booth');

export function getMode(search = '', width = 1920, hash = '') {
  // Phones always get the phone flow: the booth layout needs a big screen.
  if (width < 700) return 'phone';
  // #phone / #booth also pick the mode, for hosts that pass only a plain #name (the hosted test build)
  const h = String(hash).replace('#', '');
  if (h === 'booth' || h === 'phone') return h;
  const m = new URLSearchParams(search).get('mode');
  if (m === 'booth' || m === 'phone') return m;
  return width < 700 ? 'phone' : 'booth';
}
