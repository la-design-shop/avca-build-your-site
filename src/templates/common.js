import { esc } from '../escape.js';
import { cssVars } from '../color.js';
import { crestSVG } from '../crest.js';
import { ASSET_BASE } from '../config.js';

export const SPORT_INFO = {
  volleyball: { label: 'Volleyball', photos: ['vb-spike', 'vb-block', 'vb-serve', 'vb-bench'], programs: ['Club Teams', 'Beach', 'Clinics', 'Summer Camps'] },
  basketball: { label: 'Basketball', photos: ['bb-practice', 'bb-practice', 'bb-practice', 'bb-practice'], programs: ['Travel Teams', 'Skills Academy', 'Leagues', 'Summer Camps'] },
  soccer: { label: 'Soccer', photos: ['sc-action', 'sc-team', 'sc-action', 'sc-team'], programs: ['Competitive', 'Recreational', 'Academy', 'Summer Camps'] },
  baseball: { label: 'Baseball', photos: ['base-action', 'base-action', 'base-action', 'base-action'], programs: ['Travel Teams', 'Showcases', 'Lessons', 'Summer Camps'] },
  lacrosse: { label: 'Lacrosse', photos: ['lax-action', 'lax-action', 'lax-action', 'lax-action'], programs: ['Club Teams', 'Box League', 'Clinics', 'Summer Camps'] },
};

export const photo = (name) => `${ASSET_BASE}/photos/${name}.webp`;

/** Everything a template needs, pre-escaped. */
export function ctx(design) {
  const sport = SPORT_INFO[design.sport] || SPORT_INFO.volleyball;
  const rawName = (design.name || '').trim() || 'Your Club Name';
  const yearMatch = /(19|20)\d{2}/.exec(design.est || '');
  return {
    d: design,
    name: esc(rawName),
    first: esc(rawName.split(' ')[0]),
    est: esc((design.est || '').trim()),
    years: yearMatch ? Math.max(1, new Date().getFullYear() - Number(yearMatch[0])) : 12,
    sport,
    sportLabel: esc(sport.label),
    crest: (size = '') => `<span class="crest-wrap ${size}">${crestSVG(design, design.crest)}</span>`,
    vars: cssVars(design),
    p: (i) => photo(sport.photos[i % sport.photos.length]),
  };
}

export const wrap = (style, c, inner) => `<div class="site tpl-${style}" style="${c.vars}">${inner}</div>`;

export const ticker = (text, cls = '') =>
  `<div class="ticker ${cls}"><div class="ticker-track" data-anim="ticker">${`<span>${text}</span>`.repeat(6)}</div></div>`;

export const ICON = {
  arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  chevrons: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7l6 5 6-5M6 13l6 5 6-5"/></svg>',
  info: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};
