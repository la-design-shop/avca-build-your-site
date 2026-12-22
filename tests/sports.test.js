import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { SPORT_INFO, SPORT_IDS } from '../src/sports.js';
import { STYLES, DEFAULT_DESIGN, normalizeDesign } from '../src/state.js';
import { renderHome } from '../src/templates/index.js';
import { heroLines } from '../src/templates/common.js';
import { crestSVG, MARKS } from '../src/crest.js';
import { encodeDesign, decodeDesign } from '../src/share.js';
import { samplesFor, shotSrc } from '../src/samples.js';
import { createFlow } from '../src/flow.js';

const design = (sport, over = {}) => ({ ...DEFAULT_DESIGN, sport, name: 'Lone Star', ...over });
const WORDS = {
  volleyball: /volleyball|serve|beach/i, baseball: /baseball|softball|t-ball|ballpark|pitch(ing)?|hitting/i,
  basketball: /basketball|dribbl|3v3/i, soccer: /soccer|futsal|kick/i, lacrosse: /lacrosse|face-off|ground ball/i, hockey: /hockey|rink|ice|skat|puck/i,
};
const others = (sport) => Object.entries(WORDS).filter(([id]) => id !== sport).map(([, re]) => re);

describe('sports', () => {
  it('offers the six sports, volleyball first', () => {
    expect(SPORT_IDS).toEqual(['volleyball', 'baseball', 'basketball', 'soccer', 'lacrosse', 'hockey']);
  });
  for (const sport of SPORT_IDS) {
    it(`${sport}: every style opens on its own photo`, () => {
      const leads = STYLES.map((style) => /bg-show[^>]*><i class="on" style="[^"]*photos\/([a-z-]+)\.webp/.exec(renderHome(design(sport, { style })))[1]);
      expect(new Set(leads).size, leads.join()).toBe(STYLES.length);
    });
    it(`${sport}: every style uses only its own words and photos`, () => {
      const own = SPORT_INFO[sport].photos[0].slice(0, 3);
      for (const style of STYLES) {
        const html = renderHome(design(sport, { style }));
        others(sport).forEach((re) => expect(html, style).not.toMatch(re));
        const used = [...html.matchAll(/photos\/([a-z]{2}-)/g)].map((m) => m[1]);
        expect(used.length).toBeGreaterThan(5);
        expect(new Set(used)).toEqual(new Set([own]));
      }
    });
    it(`${sport}: every mark avoids the other sport's name`, () => {
      MARKS.forEach((_, i) => others(sport).forEach((re) => expect(crestSVG(design(sport), i)).not.toMatch(re)));
    });
    it(`${sport}: has all photos, sample images and style thumbnails on disk`, () => {
      SPORT_INFO[sport].photos.forEach((p) => expect(existsSync(`upload/photos/${p}.webp`), p).toBe(true));
      expect(SPORT_INFO[sport].photos).toHaveLength(13);
      [...shotSrc('booth', sport), ...shotSrc('phone', sport)].forEach((s) => expect(existsSync(s.split('?')[0]), s).toBe(true));
      const dir = SPORT_INFO[sport].assetDir;
      STYLES.forEach((s) => expect(existsSync(`assets/thumbs/${dir}${s}.webp`), s).toBe(true));
      expect(samplesFor(sport).map((s) => s.style)).toEqual(STYLES);
      expect(samplesFor(sport).every((s) => s.sport === sport)).toBe(true);
    });
  }
  it('draws a different ball, stick or puck on the crests', () => {
    expect(new Set(SPORT_IDS.map((s) => crestSVG(design(s), 0))).size).toBe(SPORT_IDS.length);
  });
  it('splits hockey names for the Classic headline without repeating the sport', () => {
    expect(heroLines('Cedar Ridge Hockey Club', SPORT_INFO.hockey)).toEqual(['Cedar Ridge', 'Hockey Club']);
    expect(heroLines('Lakeside HC', SPORT_INFO.hockey)).toEqual(['Lakeside HC', 'Hockey']);
    expect(heroLines('Lakeside Wolves', SPORT_INFO.hockey)).toEqual(['Lakeside Wolves', 'Hockey']);
  });
  it('keeps the sport on the take-home link', () => {
    expect(decodeDesign(encodeDesign(design('hockey'))).sport).toBe('hockey');
    expect(normalizeDesign({ sport: 'curling' }).sport).toBe('volleyball');
  });
  it('a reset between visitors keeps the chosen sport', () => {
    const f = createFlow(() => {}, 'hockey');
    f.set({ name: 'Wolves' }); f.reset();
    expect(f.design).toMatchObject({ sport: 'hockey', name: '' });
  });
  it('visitors never see a sport step', () => {
    expect(readFileSync('src/app.js', 'utf8')).toContain("const BUILD = ['style', 'name', 'colors', 'crest'];");
  });
});
