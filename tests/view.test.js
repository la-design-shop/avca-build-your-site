import { describe, it, expect } from 'vitest';
import { renderView, shareUrl, qrSVG } from '../src/view.js';
import { encodeDesign } from '../src/share.js';

const d = { style: 'tnba', name: 'Lone <Star> VBC', est: 'Est. 2009', sport: 'volleyball', primary: '#0B2545', secondary: '#F2B705', crest: 1 };

describe('share viewer', () => {
  it('builds a link that carries the design in the hash', () => {
    expect(shareUrl(d, 'https://x.test')).toBe(`https://x.test/view.html#d=${encodeDesign(d)}`);
  });
  it('renders the escaped club site for a valid link', () => {
    const html = renderView(`#d=${encodeDesign(d)}`);
    expect(html).toContain('Lone &lt;Star&gt; VBC');
    expect(html).toContain('tpl-tnba');
    expect(html).toContain('Build your own');
  });
  it('shows a friendly fallback for a broken link', () => {
    const html = renderView('#d=bad');
    expect(html).toContain('Build your own');
    expect(html).not.toMatch(/error|undefined|null/i);
  });
  it('draws a QR code as inline svg', () => {
    expect(qrSVG('https://x.test/view.html#d=abc')).toMatch(/^<svg[\s\S]*<\/svg>$/);
  });
});
