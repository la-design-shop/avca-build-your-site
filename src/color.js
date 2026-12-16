const INK = '#0B0B0F';
const WHITE = '#FFFFFF';

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const hex2 = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0').toUpperCase();

function lum(hex) {
  return rgb(hex)
    .map((c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; })
    .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
}

export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export const onColor = (hex) => (contrast(WHITE, hex) >= contrast(INK, hex) ? WHITE : INK);

/** amount -1..1: negative mixes toward black, positive toward white */
export function shade(hex, amount) {
  const t = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  return '#' + rgb(hex).map((c) => hex2(c + (t - c) * p)).join('');
}

export function cssVars({ primary, secondary }) {
  return [
    `--c1:${primary}`, `--on1:${onColor(primary)}`,
    `--c2:${secondary}`, `--on2:${onColor(secondary)}`,
    `--c1-dark:${shade(primary, -0.45)}`, `--c1-soft:${shade(primary, 0.88)}`,
  ].join(';');
}

export const PALETTES = [
  { id: 'navy-gold', label: 'Navy & Gold', primary: '#0B2545', secondary: '#F2B705' },
  { id: 'black-red', label: 'Black & Red', primary: '#111114', secondary: '#E10600' },
  { id: 'royal-white', label: 'Royal & White', primary: '#1D4ED8', secondary: '#FFFFFF' },
  { id: 'green-gold', label: 'Forest & Gold', primary: '#0F5132', secondary: '#F2C14E' },
  { id: 'maroon-silver', label: 'Maroon & Silver', primary: '#6D1A36', secondary: '#C0C5CE' },
  { id: 'black-teal', label: 'Black & Teal', primary: '#0E0E10', secondary: '#14B8A6' },
  { id: 'purple-gold', label: 'Purple & Gold', primary: '#4B1D8F', secondary: '#F2B705' },
  { id: 'orange-navy', label: 'Orange & Navy', primary: '#F26B1D', secondary: '#0B2545' },
  { id: 'red-white', label: 'Red & White', primary: '#C8102E', secondary: '#FFFFFF' },
  { id: 'columbia-navy', label: 'Columbia & Navy', primary: '#9BCBEB', secondary: '#0B2545' },
  { id: 'black-volt', label: 'Black & Volt', primary: '#0B0B0F', secondary: '#D4FF00' },
  { id: 'crimson-cream', label: 'Crimson & Cream', primary: '#9E1B32', secondary: '#F3E9D2' },
];
