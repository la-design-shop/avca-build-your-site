/**
 * The five sample clubs on the start screen. The start screen shows them as still images captured from
 * the real templates (assets/attract, made by tools/capture_attract.py) instead of live pages: rebuilding
 * a full homepage every few seconds made the kiosk stutter and costs phones memory.
 */
export const SAMPLES = [
  { style: 'fountain', name: 'Cedar Ridge VBC', est: 'Est. 2014', sport: 'volleyball', primary: '#0F5132', secondary: '#F2C14E', crest: 4 },
  { style: 'nevada', name: 'Lone Star VBC', est: 'Est. 2009', sport: 'volleyball', primary: '#0B2545', secondary: '#F2B705', crest: 6 },
  { style: 'bolts', name: 'Harbor City Elite', est: 'Est. 1998', sport: 'volleyball', primary: '#5AAEE0', secondary: '#0E1B2A', crest: 10 },
  { style: 'tph', name: 'Summit Volleyball Academy', est: 'Est. 2011', sport: 'volleyball', primary: '#4B1D8F', secondary: '#F2B705', crest: 11 },
  { style: 'tnba', name: 'Westside 18s', est: 'Est. 2005', sport: 'volleyball', primary: '#F26B1D', secondary: '#0B2545', crest: 9 },
];

export const shotSrc = (mode) => (mode === 'phone' ? ['assets/attract/phone.webp?v=2'] : SAMPLES.map((s) => `assets/attract/${s.style}.webp?v=2`));

// Only the image on screen and the next one get a src; the rest load as the slideshow reaches them and are
// unloaded after, so the kiosk never holds more than two decoded images.
export const attractShots = (mode) => shotSrc(mode)
  .map((src, i) => `<img class="shot${i === 0 ? ' on' : ''}" data-src="${src}"${i < 2 ? ` src="${src}"` : ''} alt="" decoding="async" draggable="false">`)
  .join('');
