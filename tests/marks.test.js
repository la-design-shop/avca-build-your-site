import { describe, it, expect } from 'vitest';
import { MARKS, MARK_GROUPS, crestSVG, LOGO_CREST } from '../src/crest.js';
import { normalizeDesign, STYLES } from '../src/state.js';
import { renderHome } from '../src/templates/index.js';
import { encodeDesign, decodeDesign } from '../src/share.js';

const d = { style: 'nevada', name: 'Lone Star Volleyball Club', est: 'Est. 2009', sport: 'volleyball', primary: '#0B2545', secondary: '#F2B705', crest: 0, logo: '' };

describe('stock mark library', () => {
  it('offers varsity letters, mascots and crests', () => {
    expect(MARK_GROUPS.map((g) => g.id)).toEqual(['varsity', 'mascots', 'crests']);
    expect(MARKS.filter((m) => m.group === 'varsity').length).toBeGreaterThanOrEqual(4);
    expect(MARKS.filter((m) => m.group === 'mascots').length).toBeGreaterThanOrEqual(8);
    expect(MARKS.filter((m) => m.group === 'crests').length).toBeGreaterThanOrEqual(6);
  });
  it('keeps the original three crests at 0, 1 and 2', () => {
    expect(MARKS.slice(0, 3).map((m) => m.group)).toEqual(['crests', 'crests', 'crests']);
  });
  it('draws every mark in the club colors as one svg', () => {
    MARKS.forEach((m, i) => {
      const svg = crestSVG(d, i);
      expect(svg.startsWith('<svg class="crest"')).toBe(true);
      expect((svg.match(/<svg class="crest"/g) || []).length).toBe(1);
      expect(svg).toContain(d.primary);
      expect(svg).toMatch(/aria-label="[^"]+"/);
    });
  });
  it('escapes club names inside marks that print the name', () => {
    MARKS.forEach((m, i) => {
      expect(crestSVG({ ...d, name: '<b>"Evil" & Co</b>' }, i)).not.toMatch(/<b>|"Evil"/);
    });
  });
  it('uses no element ids, so many marks can share one page', () => {
    MARKS.forEach((m, i) => expect(crestSVG(d, i)).not.toMatch(/\sid="/));
  });
});

describe('picking a mark', () => {
  it('accepts any library index and keeps the uploaded logo separate', () => {
    expect(normalizeDesign({ ...d, crest: MARKS.length - 1 }).crest).toBe(MARKS.length - 1);
    expect(normalizeDesign({ ...d, crest: MARKS.length }).crest).toBe(0);
    expect(normalizeDesign({ ...d, crest: LOGO_CREST }).crest).toBe(0);
  });
  it('round-trips a library mark through the share link', () => {
    expect(decodeDesign(encodeDesign({ ...d, crest: 9 })).crest).toBe(9);
  });
});

describe('mascot credit', () => {
  const mascot = MARKS.findIndex((m) => m.group === 'mascots');
  it('credits the mascot art in the footer only when a mascot is used', () => {
    for (const style of STYLES) {
      expect(renderHome({ ...d, style, crest: mascot })).toContain('game-icons.net');
      expect(renderHome({ ...d, style, crest: 0 })).not.toContain('game-icons.net');
    }
  });
});
