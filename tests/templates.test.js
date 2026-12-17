import { describe, it, expect } from 'vitest';
import { renderHome, TEMPLATE_META } from '../src/templates/index.js';
import { STYLES, DEFAULT_DESIGN } from '../src/state.js';

const base = { ...DEFAULT_DESIGN, name: 'Lone Star VBC', est: 'Est. 2009' };

describe('templates', () => {
  for (const style of STYLES) {
    describe(style, () => {
      const html = renderHome({ ...base, style });
      it('shows the club name, crest and style class', () => {
        expect(html).toContain('Lone Star VBC');
        expect(html).toContain('<svg class="crest"');
        expect(html).toContain(`tpl-${style}`);
      });
      it('escapes hostile names and never emits script', () => {
        const bad = renderHome({ ...base, style, name: '<img src=x onerror=alert(1)>' });
        expect(bad).not.toContain('<img src=x');
        expect(bad).not.toMatch(/<script/i);
      });
      it('does not pin the headline to one line for long names', () => {
        const long = renderHome({ ...base, style, name: 'Southern California Volleyball Club Elite 18s Gold' });
        expect(long).not.toMatch(/white-space:\s*nowrap/);
      });
      it('marks animated elements for the motion engine', () => {
        expect(html).toMatch(/data-anim="(rise|count|ticker|kenburns|slide)"/);
      });
      it('has picker metadata', () => {
        expect(TEMPLATE_META[style].label).toBeTruthy();
      });
      it('is a full homepage: at least eight sections and a footer with the club name', () => {
        expect((html.match(/<section\b/g) || []).length).toBeGreaterThanOrEqual(8);
        expect(html).toMatch(/<footer\b[\s\S]*Lone Star VBC[\s\S]*<\/footer>/);
      });
      it('uses the house motion set beyond rise', () => {
        expect(html).toMatch(/data-anim="(fade|left|right|zoom|draw|carousel|slideshow)"/);
      });
    });
  }
  it('names styles generically, never after a live client', () => {
    expect(STYLES.map((s) => TEMPLATE_META[s].label)).toEqual(['Showcase', 'Elite', 'Classic', 'Academy', 'Editorial']);
    const all = STYLES.map((s) => renderHome({ ...base, style: s })).join(' ');
    expect(all).not.toMatch(/Nevada|Bolts|Fountain City|TPH|TNBA|Basketball Academy/);
  });
  it('uses the sport photo set', () => {
    expect(renderHome({ ...base, sport: 'soccer' })).toContain('/photos/sc-');
    expect(renderHome({ ...base, sport: 'volleyball' })).toContain('/photos/vb-');
  });
});
