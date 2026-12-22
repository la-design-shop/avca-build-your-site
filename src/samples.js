import { SPORT_IDS, sportInfo, DEFAULT_SPORT } from './sports.js';

/**
 * The five sample clubs on the start screen (listed per sport in sports.js). The start screen shows them as still
 * images captured from the real templates (assets/attract, made by tools/capture_attract.py) instead of live pages:
 * rebuilding a full homepage every few seconds made the kiosk stutter and costs phones memory.
 */
export const samplesFor = (sport = DEFAULT_SPORT) => {
  const id = SPORT_IDS.includes(sport) ? sport : DEFAULT_SPORT;
  return sportInfo(id).samples.map((s) => ({ ...s, sport: id }));
};

export const shotSrc = (mode, sport = DEFAULT_SPORT) => {
  const dir = `assets/attract/${sportInfo(sport).assetDir}`;
  return mode === 'phone' ? [`${dir}phone.webp?v=3`] : samplesFor(sport).map((s) => `${dir}${s.style}.webp?v=3`);
};

// Only the image on screen and the next one get a src; the rest load as the slideshow reaches them and are
// unloaded after, so the kiosk never holds more than two decoded images.
export const attractShots = (mode, sport = DEFAULT_SPORT) => shotSrc(mode, sport)
  .map((src, i) => `<img class="shot${i === 0 ? ' on' : ''}" data-src="${src}"${i < 2 ? ` src="${src}"` : ''} alt="" decoding="async" draggable="false">`)
  .join('');
