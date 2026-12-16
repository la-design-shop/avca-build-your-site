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
    });
  }
  it('uses the sport photo set', () => {
    expect(renderHome({ ...base, sport: 'soccer' })).toContain('/assets/photos/sc-');
    expect(renderHome({ ...base, sport: 'volleyball' })).toContain('/assets/photos/vb-');
  });
});
