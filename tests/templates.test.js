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
    expect(STYLES.map((s) => TEMPLATE_META[s].label)).toEqual(['Classic', 'Showcase', 'Elite', 'Academy', 'Editorial']);
    const all = STYLES.map((s) => renderHome({ ...base, style: s })).join(' ');
    expect(all).not.toMatch(/Nevada|Bolts|Fountain City|TPH|TNBA|Basketball Academy/);
  });
  it('always builds a volleyball site, whatever sport a link carries', () => {
    const html = renderHome({ ...base, sport: 'soccer' });
    expect(html).toContain('/photos/vb-');
    expect(html).not.toContain('/photos/sc-');
    expect(html).not.toMatch(/soccer|basketball|lacrosse|baseball/i);
  });
});

describe('elite style follows the Oakwood layout', () => {
  const html = renderHome({ ...base, style: 'bolts' });
  it('has a floating nav card with an announcement bar and join/login buttons', () => {
    expect(html).toMatch(/class="ok-nav"[\s\S]*class="ok-announce"/);
    expect(html).toMatch(/ok-join[\s\S]*ok-login/);
  });
  it('has program tabs over edge-to-edge program cards', () => {
    expect(html).toMatch(/class="ok-tabs"/);
    expect((html.match(/class="ok-prog(?: alt)?"/g) || []).length).toBe(4);
  });
  it('has the mission card with a slideshow, thumbnails and arrows', () => {
    const mission = html.slice(html.indexOf('ok-mission'), html.indexOf('ok-alumni'));
    for (const part of ['data-anim="slideshow"', 'ok-thumbs', 'ok-arrows']) expect(mission).toContain(part);
  });
  it('lists commits and professional legacy cards', () => {
    expect((html.match(/class="ok-commit\b/g) || []).length).toBe(12);
  });
  it('has a stories carousel, store tiles, social wall tabs and a club hashtag', () => {
    expect(html).toMatch(/ok-stories[\s\S]*data-anim="carousel"/);
    expect((html.match(/class="hz ok-tile\b/g) || []).length).toBe(2);
    expect(html).toMatch(/ok-tabs-soc/);
    expect(html).toContain('#WeAre<span>Lone</span>');
  });
  it('keeps middle dots out of the copy', () => {
    expect(html).not.toMatch(/·|•/);
  });
});

describe('hero headline: club name over the sport, in every style', () => {
  const h1 = (name, style = 'fountain', sport = 'volleyball') => {
    const box = document.createElement('div');
    box.innerHTML = renderHome({ ...base, style, name, sport });
    const el = box.querySelector('[data-zone="hero"] h1');
    return [el.querySelector('b').textContent, (el.querySelector('span') || { textContent: '' }).textContent];
  };
  it('splits a name that already says what it is', () => {
    expect(h1('Riverview Volleyball Club')).toEqual(['Riverview', 'Volleyball Club']);
    expect(h1('Summit Volleyball Academy')).toEqual(['Summit', 'Volleyball Academy']);
    expect(h1('Coastal Volleyball')).toEqual(['Coastal', 'Volleyball']);
  });
  it('adds the missing part for short names', () => {
    expect(h1('Cedar Ridge VBC')).toEqual(['Cedar Ridge VBC', 'Volleyball']);
    expect(h1('Harbor City Elite')).toEqual(['Harbor City Elite', 'Volleyball']);
    expect(h1('Riverview Club')).toEqual(['Riverview Club', 'Volleyball']);
  });
  it('uses the same two lines in all five styles, for both sports, with no slogan', () => {
    for (const style of STYLES) {
      expect(h1('Lakeside Wolves', style, 'hockey'), style).toEqual(['Lakeside Wolves', 'Hockey']);
      expect(h1('', style, 'hockey'), style).toEqual(['Your Club Name', 'Hockey']);
      expect(h1('Summit Volleyball Academy', style), style).toEqual(['Summit', 'Volleyball Academy']);
      const box = document.createElement('div');
      box.innerHTML = renderHome({ ...base, style, name: 'Lakeside Wolves', sport: 'hockey' });
      const hero = box.querySelector('[data-zone="hero"]');
      hero.querySelectorAll('header').forEach((h) => h.remove());
      expect(hero.textContent.match(/Lakeside Wolves/g), style).toHaveLength(1);
    }
  });
  it('never says volleyball twice', () => {
    expect(h1('Volleyball Club of Austin')).toEqual(['Volleyball Club of Austin', '']);
  });
});
