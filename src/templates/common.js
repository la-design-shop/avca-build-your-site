import { esc } from '../escape.js';
import { cssVars } from '../color.js';
import { crestSVG, LOGO_CREST, isMascot } from '../crest.js';
import { ASSET_BASE } from '../config.js';
import { logoSrc } from '../logo.js';

/*
 * Per-sport content. `programs` drive the main program tiles, `more` fills larger grids,
 * `camps` the camps & clinics row, `news` the news cards. Photos cycle when a grid needs more.
 */
export const SPORT_INFO = {
  volleyball: {
    label: 'Volleyball',
    photos: ['vb-spike', 'vb-block', 'vb-serve', 'vb-bench', 'vb-dig', 'vb-coach', 'vb-jump', 'vb-hold', 'vb-ready', 'vb-gym', 'vb-ball', 'vb-net', 'vb-dark'],
    programs: ['Club Teams', 'Beach', 'Clinics', 'Summer Camps'],
    more: ['Private Lessons', 'Tryouts', 'Rec League', 'Tournaments', 'Strength & Speed', 'College Recruiting'],
    camps: ['Skills Clinics', 'Pre-Tryouts', 'Summer Camps', 'School Programs'],
    news: ['Tryout dates are set for next season', 'Our 16s qualified for nationals', 'Beach registration opens this week'],
  },
  basketball: {
    label: 'Basketball',
    photos: ['bb-practice'],
    programs: ['Travel Teams', 'Skills Academy', 'Leagues', 'Summer Camps'],
    more: ['Private Training', 'Tryouts', 'Rec League', 'Tournaments', 'Shooting Lab', 'College Recruiting'],
    camps: ['Skills Clinics', 'Pre-Tryouts', 'Summer Camps', 'School Programs'],
    news: ['Tryout dates are set for next season', 'Our 15U team won the spring classic', 'Summer camp registration is open'],
  },
  soccer: {
    label: 'Soccer',
    photos: ['sc-action', 'sc-team'],
    programs: ['Competitive', 'Recreational', 'Academy', 'Summer Camps'],
    more: ['Goalkeeper Training', 'Tryouts', 'Futsal', 'Tournaments', 'Speed & Agility', 'College ID'],
    camps: ['ID Clinics', 'Pre-Tryouts', 'Summer Camps', 'School Programs'],
    news: ['Tryout dates are set for next season', 'Our U14 girls won the state cup', 'Fall rec registration is open'],
  },
  baseball: {
    label: 'Baseball',
    photos: ['base-action'],
    programs: ['Travel Teams', 'Showcases', 'Lessons', 'Summer Camps'],
    more: ['Pitching Lab', 'Tryouts', 'Rec League', 'Tournaments', 'Strength & Speed', 'College Recruiting'],
    camps: ['Hitting Clinics', 'Pre-Tryouts', 'Summer Camps', 'Catcher Camp'],
    news: ['Tryout dates are set for next season', 'Our 14U team took the regional title', 'Winter lessons are open'],
  },
  lacrosse: {
    label: 'Lacrosse',
    photos: ['lax-action'],
    programs: ['Club Teams', 'Box League', 'Clinics', 'Summer Camps'],
    more: ['Goalie Training', 'Tryouts', 'Rec League', 'Tournaments', 'Faceoff Lab', 'College Recruiting'],
    camps: ['Skills Clinics', 'Pre-Tryouts', 'Summer Camps', 'School Programs'],
    news: ['Tryout dates are set for next season', 'Our 2029s went 5-0 at the fall classic', 'Box league registration is open'],
  },
};

export const REGIONS = ['North', 'South', 'East', 'West', 'Central', 'Metro', 'Lakeside', 'Riverside', 'Valley', 'Coastal', 'Summit', 'Harbor'];

export const photo = (name) => `${ASSET_BASE}/photos/${name}.webp`;

/** Everything a template needs, pre-escaped. */
export function ctx(design) {
  const sport = SPORT_INFO[design.sport] || SPORT_INFO.volleyball;
  const rawName = (design.name || '').trim() || 'Your Club Name';
  const yearMatch = /(19|20)\d{2}/.exec(design.est || '');
  const handle = rawName.replace(/[^A-Za-z0-9]+/g, '').toLowerCase() || 'yourclub';
  return {
    d: design,
    name: esc(rawName),
    first: esc(rawName.split(' ')[0]),
    handle: esc(handle),
    est: esc((design.est || '').trim()),
    year: yearMatch ? yearMatch[0] : '',
    years: yearMatch ? Math.max(1, new Date().getFullYear() - Number(yearMatch[0])) : 12,
    sport,
    sportLabel: esc(sport.label),
    sportLower: esc(sport.label.toLowerCase()),
    crest: (size = '') => (design.crest === LOGO_CREST && design.logo
      ? `<span class="crest-wrap logo ${size}"><img src="${esc(logoSrc(design.logo))}" alt="${esc(rawName)} logo"></span>`
      : `<span class="crest-wrap ${size}">${crestSVG(design, design.crest)}</span>`),
    crestAlt: (v, size = '') => `<span class="crest-wrap ${size}">${crestSVG(design, v)}</span>`,
    vars: cssVars(design),
    credit: isMascot(design.crest) ? `${credit}<span class="credit art">Mascot art: game-icons.net, CC BY 3.0</span>` : credit,
    p: (i) => photo(sport.photos[((i % sport.photos.length) + sport.photos.length) % sport.photos.length]),
    bg: (i) => `background-image:url(${photo(sport.photos[((i % sport.photos.length) + sport.photos.length) % sport.photos.length])})`,
  };
}

export const wrap = (style, c, inner) => `<div class="site tpl-${style}" style="${c.vars}">${inner}</div>`;

export const ticker = (text, cls = '') =>
  `<div class="ticker ${cls}"><div class="ticker-track" data-anim="ticker">${`<span>${text}</span>`.repeat(6)}</div></div>`;

/** Hero slideshow: stacked photo layers that cross-fade, each with a slow zoom. */
export const slideshow = (c, idx, cls = '') =>
  `<div class="bg-show ${cls}" data-anim="slideshow">${idx.map((i, n) => `<i class="${n === 0 ? 'on' : ''}" style="${c.bg(i)}"></i>`).join('')}</div>`;

/** Slick-style carousel wrapper. `per` = cards visible at desktop. */
export const carousel = (cards, per, cls = '', dots = true) =>
  `<div class="car ${cls}" data-anim="carousel" data-per="${per}" style="--per:${per}"><div class="car-vp"><div class="trk">${cards.join('')}</div></div>${dots ? `<nav aria-hidden="true">${cards.slice(0, Math.max(1, cards.length - per + 1)).map((_, i) => `<b class="${i === 0 ? 'on' : ''}"></b>`).join('')}</nav>` : ''}</div>`;

export const ICON = {
  arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  chevrons: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7l6 5 6-5M6 13l6 5 6-5"/></svg>',
  info: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  news: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 8h10M7 12h6M7 16h10"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  left: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>',
};

const SOC = {
  ig: '<path d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm4 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.2-1.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>',
  fb: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z"/>',
  x: '<path d="M4 4h4.5l4 5.6L17.2 4H20l-6.2 7.2L20.5 20H16l-4.4-6L6.5 20H3.8l6.6-7.6z"/>',
  yt: '<path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
};
/** Row of social icons. */
export const socials = (cls = '') =>
  `<span class="soc ${cls}">${['ig', 'fb', 'x', 'yt'].map((k) => `<i><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">${SOC[k]}</svg></i>`).join('')}</span>`;

/** A neutral sponsor tile: the club drops its partners' logos in here. */
export const sponsor = (n) => `<span class="spon"><b>Sponsor</b><small>Logo ${n}</small></span>`;

/** "Website by LeagueApps" credit used in every footer. */
export const credit = '<span class="credit">Website by <b>LeagueApps</b></span>';
