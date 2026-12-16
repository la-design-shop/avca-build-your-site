import { normalizeDesign } from '../state.js';
import { nevada } from './nevada.js';
import { bolts } from './bolts.js';
import { fountain } from './fountain.js';
import { tph } from './tph.js';
import { tnba } from './tnba.js';

const RENDER = { nevada, bolts, fountain, tph, tnba };

export const TEMPLATE_META = {
  nevada: { label: 'Nevada', blurb: 'Bright, photo-first, built for multi-program clubs' },
  bolts: { label: 'Bolts', blurb: 'Dark, bold and elite, made for big numbers' },
  fountain: { label: 'Fountain City', blurb: 'Classic club feel with a centered crest' },
  tph: { label: 'TPH Academy', blurb: 'Academy-style, wide type, mission-driven' },
  tnba: { label: 'TNBA', blurb: 'Black and white, editorial, all attitude' },
};

export function renderHome(design) {
  const d = normalizeDesign(design);
  return RENDER[d.style](d);
}
