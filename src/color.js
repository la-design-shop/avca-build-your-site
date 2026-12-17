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

// Club color pairs modeled on popular D1 programs, this year's Final Four first. Named by color only.
export const PALETTES = [
  { id: 'cardinal-black', label: 'Cardinal & Black', primary: '#AD0000', secondary: '#111111' },
  { id: 'navy-white', label: 'Navy & White', primary: '#041E42', secondary: '#FFFFFF' },
  { id: 'royal-gold', label: 'Royal & Gold', primary: '#003594', secondary: '#FFB81C' },
  { id: 'cardinal-white', label: 'Cardinal & White', primary: '#C5050C', secondary: '#FFFFFF' },
  { id: 'scarlet-cream', label: 'Scarlet & Cream', primary: '#D00000', secondary: '#FDF2D9' },
  { id: 'royal-white', label: 'Royal & White', primary: '#0033A0', secondary: '#FFFFFF' },
  { id: 'burnt-orange', label: 'Burnt Orange & White', primary: '#BF5700', secondary: '#FFFFFF' },
  { id: 'maroon-white', label: 'Maroon & White', primary: '#500000', secondary: '#FFFFFF' },
  { id: 'orange-blue', label: 'Orange & Blue', primary: '#0021A5', secondary: '#FA4616' },
  { id: 'red-royal', label: 'Red & Royal', primary: '#C8102E', secondary: '#0033A0' },
  { id: 'cardinal-gold', label: 'Cardinal & Gold', primary: '#990000', secondary: '#FFC72C' },
  { id: 'purple-gold', label: 'Purple & Gold', primary: '#461D7C', secondary: '#FDD023' },
  { id: 'black-gold', label: 'Black & Old Gold', primary: '#111111', secondary: '#CEB888' },
  { id: 'navy-orange', label: 'Navy & Orange', primary: '#0C2340', secondary: '#E87722' },
  { id: 'crimson-white', label: 'Crimson & White', primary: '#9E1B32', secondary: '#FFFFFF' },
  { id: 'carolina-navy', label: 'Carolina & Navy', primary: '#13294B', secondary: '#7BAFD4' },
  { id: 'green-gold', label: 'Green & Gold', primary: '#154734', secondary: '#FFB81C' },
  { id: 'garnet-gold', label: 'Garnet & Gold', primary: '#782F40', secondary: '#CEB888' },
  { id: 'maroon-orange', label: 'Maroon & Orange', primary: '#861F41', secondary: '#E5751F' },
  { id: 'black-volt', label: 'Black & Volt', primary: '#0B0B0F', secondary: '#D4FF00' },
];
