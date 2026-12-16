import { esc } from './escape.js';
import { onColor } from './color.js';

const SKIP = new Set(['of', 'the', 'club', 'and', '&', 'a']);

export function initials(name) {
  const words = String(name || '').split(/\s+/).filter((w) => w && !SKIP.has(w.toLowerCase()));
  return words.slice(0, 3).map((w) => [...w][0].toUpperCase()).join('');
}

// Simple sport glyphs drawn in a 24x24 box, stroked with currentColor.
const GLYPHS = {
  volleyball: '<circle cx="12" cy="12" r="9"/><path d="M12 3c-1 4 0 7 3 9M3.6 9c4 0 7 1.5 8.4 3M20.4 9c-3 1-6 3-7.5 7M7 19.5c1-3 3-5.5 5-7.5"/>',
  basketball: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8"/>',
  soccer: '<circle cx="12" cy="12" r="9"/><path d="M12 8l3.2 2.3-1.2 3.7h-4l-1.2-3.7z M12 8V3.5M15.2 10.3l4.3-1.4M14 14l2.7 3.6M10 14l-2.7 3.6M8.8 10.3L4.5 8.9"/>',
  baseball: '<circle cx="12" cy="12" r="9"/><path d="M7 4.8c2 2 2.5 4.6 2 7.2-.5 2.6-1.4 4.6-2.8 6.4M17 4.8c-2 2-2.5 4.6-2 7.2.5 2.6 1.4 4.6 2.8 6.4"/>',
  lacrosse: '<path d="M5 20l9-9"/><path d="M14 11c-1.5-2.5-.5-6 2-7s5 1 4.5 3.5S16.5 12.5 14 11z"/>',
  football: '<ellipse cx="12" cy="12" rx="9.5" ry="6" transform="rotate(-35 12 12)"/><path d="M9.5 14.5l5-5M10.5 11.5l2 2M12 10l2 2M9 13l2 2"/>',
};

const SHAPES = [
  // shield
  (c1, c2) => `<path d="M60 6l46 14v34c0 30-20 50-46 60C34 104 14 84 14 54V20z" fill="${c1}" stroke="${c2}" stroke-width="6"/>`,
  // roundel
  (c1, c2) => `<circle cx="60" cy="60" r="52" fill="${c1}" stroke="${c2}" stroke-width="6"/><circle cx="60" cy="60" r="40" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="3 5"/>`,
  // badge (rounded hex)
  (c1, c2) => `<path d="M60 6l46 26v56L60 114 14 88V32z" fill="${c1}" stroke="${c2}" stroke-width="6" stroke-linejoin="round"/>`,
];

/** Standalone sport glyph for pickers. */
export const sportIcon = (sport) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[sport] || GLYPHS.volleyball}</svg>`;

export function crestSVG(design, variant = 0) {
  const c1 = design.primary || '#0B3D91';
  const c2 = design.secondary || '#F5B700';
  const ink = onColor(c1);
  const ini = esc(initials(design.name) || 'YC');
  const size = ini.length > 2 ? 30 : 38;
  const glyph = GLYPHS[design.sport] || GLYPHS.volleyball;
  const shape = SHAPES[variant] || SHAPES[0];
  return `<svg class="crest" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${ini} crest">`
    + shape(c1, c2)
    + `<g transform="translate(48 22)" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color:${ink}">`
    + `<svg width="24" height="24" viewBox="0 0 24 24">${glyph}</svg></g>`
    + `<text x="60" y="${variant === 1 ? 82 : 80}" text-anchor="middle" font-family="Lexend Deca, Arial Black, sans-serif" font-weight="800" font-size="${size}" fill="${ink}" letter-spacing="1">${ini}</text>`
    + '</svg>';
}
