import { esc } from './escape.js';
import { onColor, shade, contrast } from './color.js';
import { MASCOT_ART } from './mascots.js';

const SKIP = new Set(['of', 'the', 'club', 'and', '&', 'a']);

export function initials(name) {
  const words = String(name || '').split(/\s+/).filter((w) => w && !SKIP.has(w.toLowerCase()));
  return words.slice(0, 3).map((w) => [...w][0].toUpperCase()).join('');
}

/** Picked when a visitor uploads their own logo. Kept apart from the library indexes. */
export const LOGO_CREST = 99;

// Simple sport glyphs drawn in a 24x24 box, stroked with currentColor.
const GLYPHS = {
  volleyball: '<circle cx="12" cy="12" r="9"/><path d="M12 3c-1 4 0 7 3 9M3.6 9c4 0 7 1.5 8.4 3M20.4 9c-3 1-6 3-7.5 7M7 19.5c1-3 3-5.5 5-7.5"/>',
  basketball: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8"/>',
  soccer: '<circle cx="12" cy="12" r="9"/><path d="M12 8l3.2 2.3-1.2 3.7h-4l-1.2-3.7z M12 8V3.5M15.2 10.3l4.3-1.4M14 14l2.7 3.6M10 14l-2.7 3.6M8.8 10.3L4.5 8.9"/>',
  baseball: '<circle cx="12" cy="12" r="9"/><path d="M7 4.8c2 2 2.5 4.6 2 7.2-.5 2.6-1.4 4.6-2.8 6.4M17 4.8c-2 2-2.5 4.6-2 7.2.5 2.6 1.4 4.6 2.8 6.4"/>',
  lacrosse: '<path d="M5 20l9-9"/><path d="M14 11c-1.5-2.5-.5-6 2-7s5 1 4.5 3.5S16.5 12.5 14 11z"/>',
  football: '<ellipse cx="12" cy="12" rx="9.5" ry="6" transform="rotate(-35 12 12)"/><path d="M9.5 14.5l5-5M10.5 11.5l2 2M12 10l2 2M9 13l2 2"/>',
};

/** Standalone sport glyph for pickers. */
export const sportIcon = (sport) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[sport] || GLYPHS.volleyball}</svg>`;

const VARSITY = "Graduate, 'Alfa Slab One', 'Archivo Black', Georgia, serif";
const WIDE = "Archivo, 'Archivo Black', 'Arial Black', sans-serif";

/** Everything a mark needs: colors with readable inks, initials, short name, year. */
function paints(design) {
  const c1 = design.primary || '#0B3D91';
  const c2 = design.secondary || '#F5B700';
  const name = String(design.name || '').trim() || 'Your Club';
  const ini = initials(name) || 'YC';
  const words = name.split(/\s+/).filter((w) => !SKIP.has(w.toLowerCase()));
  const year = (/(19|20)\d{2}/.exec(design.est || '') || [''])[0];
  // a trim color that reads against c1: the accent when it has contrast, else white or ink
  const trim = contrast(c1, c2) >= 1.8 ? c2 : onColor(c1);
  return {
    c1, c2, trim, ink1: onColor(c1), ink2: onColor(c2), dark: shade(c1, -0.55), light: shade(c1, 0.85),
    ini, one: [...ini][0], two: [...ini].slice(0, 2).join(''),
    short: esc((words[0] || 'Club').toUpperCase().slice(0, 12)),
    full: esc(name.toUpperCase().slice(0, 30)),
    ring: esc(((t) => (t.length <= 24 ? t : words.slice(0, 2).join(' ').toUpperCase().slice(0, 24)))(words.join(' ').toUpperCase())),
    year: year ? `EST. ${year}` : '',
    glyph: GLYPHS[design.sport] || GLYPHS.volleyball,
    sport: esc(String(design.sport || 'volleyball').toUpperCase()),
  };
}

// Rough advance widths (in ems) for caps, so curved text spaces evenly.
const ADV = { I: 0.34, J: 0.5, ' ': 0.36, '.': 0.3, ',': 0.3, "'": 0.26, '1': 0.5, M: 0.92, W: 0.98, '&': 0.8 };
const adv = (ch) => ADV[ch] ?? 0.7;

/** Text set along a circle, one rotated glyph per character (no textPath, so no ids). */
function arcText(str, cx, cy, r, { size, fill, font = WIDE, weight = 800, bottom = false, track = 0.06, stroke = '' }) {
  const chars = [...str];
  const widths = chars.map((ch) => (adv(ch) + track) * size);
  const total = widths.reduce((a, w) => a + w, 0);
  let run = -total / 2;
  return chars.map((ch, i) => {
    const mid = run + widths[i] / 2; run += widths[i];
    const t = mid / r;
    const a = bottom ? Math.PI / 2 - t : -Math.PI / 2 + t;
    const x = cx + r * Math.cos(a); const y = cy + r * Math.sin(a);
    const rot = (a * 180) / Math.PI + (bottom ? -90 : 90);
    return ch === ' ' ? '' : `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-weight="${weight}" font-size="${size}" fill="${fill}"${stroke}>${esc(ch)}</text>`;
  }).join('');
}

/** A varsity letter: drop shadow, outer trim, inner white line, club-color fill. */
function block(text, x, y, size, p, { fill = p.c1, outer = p.trim, inner = '#FFFFFF', shadow = true, stretch = 100 } = {}) {
  const t = (paint) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${VARSITY}" font-size="${size}" style="font-stretch:${stretch}%" ${paint}>${esc(text)}</text>`;
  const o = size * 0.13; const m = size * 0.06;
  return (shadow ? `<g transform="translate(${size * 0.04} ${size * 0.05})" opacity=".35">${t(`fill="#000" stroke="#000" stroke-width="${o}" stroke-linejoin="miter"`)}</g>` : '')
    + t(`fill="${outer}" stroke="${outer}" stroke-width="${o}" stroke-linejoin="miter"`)
    + t(`fill="${inner}" stroke="${inner}" stroke-width="${m}" stroke-linejoin="miter"`)
    + t(`fill="${fill}"`);
}

const star = (x, y, r, fill) => {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`; });
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
};

/** Mascot silhouette from the 512 box, with an offset shadow in the accent color. */
function mascot(key, x, y, w, fill, shadowFill) {
  const art = MASCOT_ART[key];
  const s = w / 512; const off = w * 0.035;
  return `<g transform="translate(${x + off} ${y + off}) scale(${s})"><path d="${art.d}" fill="${shadowFill}"/></g>`
    + `<g transform="translate(${x} ${y}) scale(${s})"><path d="${art.d}" fill="${fill}"/></g>`;
}

const ribbon = (y, w, h, fill, edge) => {
  const x0 = 100 - w / 2; const x1 = 100 + w / 2; const t = h * 0.55;
  return `<path d="M${x0 - t} ${y + h * 0.18} L${x0 + 8} ${y + h * 0.18} L${x0 + 8} ${y + h * 1.18} L${x0 - t} ${y + h * 1.18} L${x0 - t + t * 0.6} ${y + h * 0.68} Z" fill="${edge}"/>`
    + `<path d="M${x1 + t} ${y + h * 0.18} L${x1 - 8} ${y + h * 0.18} L${x1 - 8} ${y + h * 1.18} L${x1 + t} ${y + h * 1.18} L${x1 + t - t * 0.6} ${y + h * 0.68} Z" fill="${edge}"/>`
    + `<rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
};

const SHIELD = 'M100 8 L182 32 V96 C182 150 146 178 100 194 C54 178 18 150 18 96 V32 Z';
const SHIELD_IN = 'M100 20 L170 40 V96 C170 143 139 167 100 181 C61 167 30 143 30 96 V40 Z';

/* ---------------- original three (120 box, kept for every existing design) ---------------- */
const legacy = (shape) => (design, p) => {
  const ini = esc(p.ini);
  const size = ini.length > 2 ? 30 : 38;
  return {
    box: 120,
    body: shape(p.c1, p.c2)
      + `<g transform="translate(48 22)" fill="none" stroke="${p.ink1}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color:${p.ink1}"><svg width="24" height="24" viewBox="0 0 24 24">${p.glyph}</svg></g>`
      + `<text x="60" y="${shape === ROUNDEL ? 82 : 80}" text-anchor="middle" font-family="Lexend Deca, Arial Black, sans-serif" font-weight="800" font-size="${size}" fill="${p.ink1}" letter-spacing="1">${ini}</text>`,
  };
};
const SHIELD120 = (c1, c2) => `<path d="M60 6l46 14v34c0 30-20 50-46 60C34 104 14 84 14 54V20z" fill="${c1}" stroke="${c2}" stroke-width="6"/>`;
const ROUNDEL = (c1, c2) => `<circle cx="60" cy="60" r="52" fill="${c1}" stroke="${c2}" stroke-width="6"/><circle cx="60" cy="60" r="40" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="3 5"/>`;
const HEXB = (c1, c2) => `<path d="M60 6l46 26v56L60 114 14 88V32z" fill="${c1}" stroke="${c2}" stroke-width="6" stroke-linejoin="round"/>`;

/* ---------------- new crests ---------------- */
const splitShield = (d, p) => ({
  body: `<path d="${SHIELD}" fill="${p.dark}"/>`
    + '<path d="M100 14 L100 188 C57 173 24 147 24 96 V36 Z" fill="' + p.c1 + '"/>'
    + '<path d="M100 14 L176 36 V96 C176 147 143 173 100 188 Z" fill="' + p.c2 + '"/>'
    + `<path d="${SHIELD}" fill="none" stroke="${p.dark}" stroke-width="8" stroke-linejoin="round"/>`
    + `<path d="${SHIELD_IN}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" opacity=".9"/>`
    + '<path d="M30 70 L100 108 L170 70 V92 L100 130 L30 92 Z" fill="#fff"/>'
    + `<path d="M30 76 L100 114 L170 76 V86 L100 124 L30 86 Z" fill="${p.dark}" opacity=".9"/>`
    + block(p.two, 100, 66, p.two.length > 1 ? 54 : 70, p, { fill: '#fff', outer: p.dark, inner: p.dark, shadow: false })
    + star(66, 150, 7, '#fff') + star(100, 160, 8, '#fff') + star(134, 150, 7, '#fff'),
});

const seal = (d, p) => ({
  body: `<circle cx="100" cy="100" r="96" fill="${p.c1}"/><circle cx="100" cy="100" r="96" fill="none" stroke="${p.trim}" stroke-width="5"/>`
    + `<circle cx="100" cy="100" r="88" fill="none" stroke="${p.ink1}" stroke-width="1.2" opacity=".7"/>`
    + `<circle cx="100" cy="100" r="62" fill="${p.ink1 === '#FFFFFF' ? '#fff' : p.dark}"/><circle cx="100" cy="100" r="62" fill="none" stroke="${p.trim}" stroke-width="4"/>`
    + `<circle cx="100" cy="100" r="55" fill="none" stroke="${p.c1}" stroke-width="1.2" stroke-dasharray="2 3"/>`
    + arcText(p.ring, 100, 100, 75, { size: p.ring.length > 16 ? 12.5 : 14.5, fill: p.ink1 })
    + arcText(p.year || p.sport, 100, 100, 75, { size: 13, fill: p.ink1, bottom: true })
    + star(28, 100, 6, p.trim) + star(172, 100, 6, p.trim)
    + block(p.two, 100, 102, p.two.length > 1 ? 50 : 66, p, { fill: p.c1, outer: p.trim, shadow: false }),
});

const pennant = (d, p) => ({
  body: `<path d="M28 18 H172 V120 C172 150 140 176 100 192 C60 176 28 150 28 120 Z" fill="${p.c1}" stroke="${p.trim}" stroke-width="7" stroke-linejoin="round"/>`
    + `<path d="M28 18 H172 V52 H28 Z" fill="${p.trim}"/>`
    + `<text x="100" y="36" text-anchor="middle" dominant-baseline="central" font-family="${WIDE}" font-weight="900" font-size="${p.short.length > 9 ? 13 : 16}" style="font-stretch:125%" fill="${onColor(p.trim)}">${p.short}</text>`
    + `<g transform="translate(64 62) scale(3)" fill="none" stroke="${p.ink1}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity=".95">${p.glyph}</g>`
    + ribbon(130, 116, 30, p.trim, shade(p.trim, -0.35))
    + `<text x="100" y="146" text-anchor="middle" dominant-baseline="central" font-family="${VARSITY}" font-size="22" fill="${onColor(p.trim)}">${esc(p.ini)}</text>`,
});

/* ---------------- varsity ---------------- */
const vBlock = (d, p) => ({ body: block(p.one, 100, 104, 190, p, { stretch: 100 }) });
const vDuo = (d, p) => ({
  body: block(p.two, 100, 104, p.two.length > 1 ? 118 : 170, p),
});
const vPatch = (d, p) => ({
  body: `<circle cx="100" cy="100" r="94" fill="${p.trim}"/><circle cx="100" cy="100" r="84" fill="${p.c1}"/>`
    + `<circle cx="100" cy="100" r="89" fill="none" stroke="${p.ink1}" stroke-width="2" stroke-dasharray="5 4" opacity=".85"/>`
    + `<circle cx="100" cy="100" r="78" fill="none" stroke="${p.trim}" stroke-width="1.5" stroke-dasharray="3 3" opacity=".6"/>`
    + block(p.one, 100, 104, 128, p, { fill: p.trim, outer: p.ink1 === '#FFFFFF' ? '#fff' : p.dark, inner: p.c1, shadow: true }),
});
const vArch = (d, p) => ({
  body: arcText(p.short, 100, 178, 136, { size: p.short.length > 8 ? 27 : 34, fill: p.c1, font: VARSITY, weight: 400, track: 0.1, stroke: ` stroke="${p.trim}" stroke-width="4" stroke-linejoin="miter" paint-order="stroke"` })
    + block(p.one, 100, 112, 112, p)
    + ribbon(160, 96, 24, p.c1, p.dark)
    + `<text x="100" y="172" text-anchor="middle" dominant-baseline="central" font-family="${WIDE}" font-weight="800" font-size="12" style="font-stretch:125%" fill="${p.ink1}">${p.year || p.sport}</text>`,
});

/* ---------------- mascots ---------------- */
const mRoundel = (key) => (d, p) => ({
  body: `<circle cx="100" cy="100" r="96" fill="${p.c1}"/><circle cx="100" cy="100" r="96" fill="none" stroke="${p.trim}" stroke-width="5"/>`
    + `<circle cx="100" cy="100" r="64" fill="#fff"/><circle cx="100" cy="100" r="64" fill="none" stroke="${p.trim}" stroke-width="5"/>`
    + arcText(p.ring, 100, 100, 80, { size: p.ring.length > 18 ? 12.5 : 14, fill: p.ink1 })
    + arcText(p.year || MASCOT_ART[key].label.toUpperCase(), 100, 100, 80, { size: 12, fill: p.ink1, bottom: true })
    + star(22, 100, 5, p.trim) + star(178, 100, 5, p.trim)
    + mascot(key, 52, 50, 96, p.c1, p.trim),
});
const mShield = (key) => (d, p) => ({
  body: `<path d="${SHIELD}" fill="${p.c1}" stroke="${p.trim}" stroke-width="8" stroke-linejoin="round"/>`
    + `<path d="${SHIELD_IN}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" opacity=".85"/>`
    + mascot(key, 46, 30, 108, '#fff', p.dark)
    + ribbon(134, 126, 30, p.trim, shade(p.trim, -0.35))
    + `<text x="100" y="150" text-anchor="middle" dominant-baseline="central" font-family="${WIDE}" font-weight="900" font-size="${p.short.length > 8 ? 13 : 17}" style="font-stretch:125%" fill="${onColor(p.trim)}">${p.short}</text>`,
});

/** The library. Indexes 0 to 2 are the original crests, so existing designs keep their mark. */
export const MARKS = [
  { id: 'shield', group: 'crests', label: 'Shield', draw: legacy(SHIELD120) },
  { id: 'roundel', group: 'crests', label: 'Roundel', draw: legacy(ROUNDEL) },
  { id: 'badge', group: 'crests', label: 'Badge', draw: legacy(HEXB) },
  { id: 'split', group: 'crests', label: 'Split shield', draw: splitShield },
  { id: 'seal', group: 'crests', label: 'College seal', draw: seal },
  { id: 'pennant', group: 'crests', label: 'Pennant crest', draw: pennant },
  { id: 'block', group: 'varsity', label: 'Block letter', draw: vBlock },
  { id: 'duo', group: 'varsity', label: 'Two-letter block', draw: vDuo },
  { id: 'patch', group: 'varsity', label: 'Letter patch', draw: vPatch },
  { id: 'arch', group: 'varsity', label: 'Arched varsity', draw: vArch },
  { id: 'eagle', group: 'mascots', label: 'Eagle', draw: mRoundel('eagle') },
  { id: 'lion', group: 'mascots', label: 'Lion', draw: mShield('lion') },
  { id: 'panther', group: 'mascots', label: 'Panther', draw: mRoundel('panther') },
  { id: 'badger', group: 'mascots', label: 'Badger', draw: mShield('badger') },
  { id: 'wildcat', group: 'mascots', label: 'Wildcat', draw: mRoundel('wildcat') },
  { id: 'bull', group: 'mascots', label: 'Bull', draw: mShield('bull') },
  { id: 'mustang', group: 'mascots', label: 'Mustang', draw: mRoundel('mustang') },
  { id: 'wolf', group: 'mascots', label: 'Wolf', draw: mShield('wolf') },
];

export const MARK_GROUPS = [
  { id: 'varsity', label: 'Varsity' },
  { id: 'mascots', label: 'Mascots' },
  { id: 'crests', label: 'Crests' },
];

export const isMascot = (crest) => MARKS[crest] && MARKS[crest].group === 'mascots';

export function crestSVG(design, variant = 0) {
  const mark = MARKS[variant] || MARKS[0];
  const p = paints(design);
  const { body, box = 200 } = mark.draw(design, p);
  return `<svg class="crest" viewBox="0 0 ${box} ${box}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(p.ini)} ${esc(mark.label.toLowerCase())}">${body}</svg>`;
}
