import { isLogoValue } from './logo.js';
import { MARKS, LOGO_CREST } from './crest.js';

export const STYLES = ['fountain', 'nevada', 'bolts', 'tph', 'tnba'];
export const SPORTS = ['volleyball', 'basketball', 'soccer', 'baseball', 'lacrosse'];

export const DEFAULT_DESIGN = Object.freeze({
  style: 'fountain',
  name: '',
  est: '',
  sport: 'volleyball',
  primary: '#0B3D91',
  secondary: '#F5B700',
  crest: 0,
  logo: '',
});

const HEX = /^#[0-9A-Fa-f]{6}$/;
const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trimStart().slice(0, max) : '');

export function normalizeDesign(obj) {
  const o = obj && typeof obj === 'object' ? obj : {};
  return {
    style: STYLES.includes(o.style) ? o.style : DEFAULT_DESIGN.style,
    name: text(o.name, 48),
    est: text(o.est, 24),
    sport: SPORTS.includes(o.sport) ? o.sport : DEFAULT_DESIGN.sport,
    primary: HEX.test(o.primary) ? o.primary : DEFAULT_DESIGN.primary,
    secondary: HEX.test(o.secondary) ? o.secondary : DEFAULT_DESIGN.secondary,
    crest: (Number.isInteger(o.crest) && o.crest >= 0 && o.crest < MARKS.length) || (o.crest === LOGO_CREST && isLogoValue(o.logo)) ? o.crest : DEFAULT_DESIGN.crest,
    logo: isLogoValue(o.logo) ? o.logo : '',
  };
}
