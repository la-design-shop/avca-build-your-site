import qrcode from 'qrcode-generator';
import { encodeDesign, decodeDesign } from './share.js';
import { renderHome } from './templates/index.js';
import { esc } from './escape.js';
import { phoneUrl } from './admin.js';
import { DEFAULT_SPORT } from './sports.js';

// Relative to the page, so the link works on the live domain and inside the hosted test build.
export const shareUrl = (design, base = location.href) => new URL(`view.html#d=${encodeDesign(design)}`, base).href;

export function qrSVG(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
}

const BAR = (name, sport) => `<div class="vw-bar"><img src="assets/brand/logo-white.svg" alt="LeagueApps" width="120" height="29"><p>${name ? `${name}, built with the Design Shop` : 'Built with the Design Shop by LeagueApps'}</p><a class="btn go" href="${esc(phoneUrl(sport))}">Build your own</a></div>`;

export function renderView(hash) {
  const m = /[#&]d=([A-Za-z0-9_-]+)/.exec(hash || '');
  const design = m ? decodeDesign(m[1]) : null;
  if (!design || !design.name) {
    return `<main class="vw-empty"><img src="assets/brand/logo-white.svg" alt="LeagueApps" width="180" height="43"><h1>This site link didn't come through.</h1><p>Build your club's site in about a minute and we'll send you a fresh link.</p><a class="btn go" href="./#phone">Build your own</a></main>`;
  }
  return `<div class="vw-site">${renderHome(design)}</div>${BAR(esc(design.name), design.sport || DEFAULT_SPORT)}`;
}
