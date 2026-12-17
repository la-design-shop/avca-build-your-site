import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync('css/app.css', 'utf8');

describe('app styles stay out of the example sites', () => {
  it('never styles bare elements inside the containers that hold a site preview', () => {
    // .attract, .stage, .reveal and #preview all contain a rendered homepage
    const leaks = css.match(/(^|[}\s,])\.(attract|stage|reveal|stage-frame|attract-stage)\s+(h[1-6]|p|a|img|section|span|b|i)\b[^{]*\{/gm) || [];
    expect(leaks).toEqual([]);
  });
  it('ships every font from the site itself', () => {
    const fonts = readFileSync('css/fonts.css', 'utf8');
    expect(fonts).not.toMatch(/https?:\/\//);
  });
});
