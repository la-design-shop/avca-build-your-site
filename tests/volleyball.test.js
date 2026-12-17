import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';

describe('the customizer is volleyball-only', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  it('offers no sport choice anywhere in the app', () => {
    const app = readFileSync('src/app.js', 'utf8');
    expect(app).not.toMatch(/data-sport|Your sport|Next: sport/);
  });
  it('counts four build steps', () => {
    const app = readFileSync('src/app.js', 'utf8');
    expect(app).toContain("const BUILD = ['style', 'name', 'colors', 'crest'];");
    expect(app).toContain('Step ${n} of ${BUILD.length}');
  });
  it('has no content for other sports', async () => {
    const { SPORT_INFO } = await import('../src/templates/common.js');
    expect(Object.keys(SPORT_INFO)).toEqual(['volleyball']);
  });
});
