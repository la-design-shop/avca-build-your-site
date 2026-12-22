import { normalizeDesign } from '../state.js';
import { nevada } from './nevada.js';
import { bolts } from './bolts.js';
import { fountain } from './fountain.js';
import { tph } from './tph.js';
import { tnba } from './tnba.js';

const RENDER = { nevada, bolts, fountain, tph, tnba };

export const TEMPLATE_META = {
  nevada: { label: 'Showcase', blurb: 'Bright and photo-first, built for clubs with lots of programs' },
  bolts: { label: 'Elite', blurb: 'Clean and athletic, built around programs, commits and alumni' },
  fountain: { label: 'Classic', blurb: 'Traditional club feel with your crest front and center' },
  tph: { label: 'Academy', blurb: 'Wide type and big numbers, built around player development' },
  tnba: { label: 'Editorial', blurb: 'Black and white, magazine-style, all attitude' },
};

export function renderHome(design) {
  const d = normalizeDesign(design);
  return RENDER[d.style](d);
}
