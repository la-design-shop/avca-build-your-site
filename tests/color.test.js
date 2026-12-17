import { describe, it, expect } from 'vitest';
import { contrast, onColor, shade, cssVars, PALETTES } from '../src/color.js';
import { esc } from '../src/escape.js';

describe('color', () => {
  it('picks dark ink on white and white on navy', () => {
    expect(onColor('#FFFFFF')).toBe('#0B0B0F');
    expect(onColor('#0B3D91')).toBe('#FFFFFF');
  });
  it('keeps readable contrast on hard colors', () => {
    for (const c of ['#FFFF00', '#FFFFFF', '#000000', '#7F7F7F', '#00FF00']) {
      expect(contrast(onColor(c), c)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('shade darkens and lightens within hex range', () => {
    expect(shade('#808080', -0.5)).toMatch(/^#[0-9A-F]{6}$/);
    expect(contrast(shade('#808080', -0.5), '#FFFFFF')).toBeGreaterThan(contrast('#808080', '#FFFFFF'));
  });
  it('cssVars sets the club color variables', () => {
    const v = cssVars({ primary: '#0B3D91', secondary: '#F5B700' });
    expect(v).toContain('--c1:#0B3D91');
    expect(v).toContain('--on1:#FFFFFF');
    expect(v).toContain('--c2:#F5B700');
  });
  it('ships 20 readable college-color palettes with unique ids and no school names', () => {
    expect(PALETTES).toHaveLength(20);
    expect(new Set(PALETTES.map((p) => p.id)).size).toBe(20);
    for (const p of PALETTES) expect(p.label).not.toMatch(/Louisville|Penn|Pitt|Wisconsin|Nebraska|Kentucky|Texas|Florida|SMU/);
    expect(PALETTES.slice(0, 4).map((p) => p.label)).toEqual(['Cardinal & Black', 'Navy & White', 'Royal & Gold', 'Cardinal & White']);
    for (const p of PALETTES) expect(contrast(onColor(p.primary), p.primary)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('esc', () => {
  it('escapes markup characters', () => {
    expect(esc(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});
