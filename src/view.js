import qrcode from 'qrcode-generator';
import { encodeDesign, decodeDesign } from './share.js';
import { renderHome } from './templates/index.js';
import { esc } from './escape.js';
import { phoneUrl } from './admin.js';
import { DEFAULT_SPORT } from './sports.js';
import { withSource } from './source.js';
import { TALK_EMAIL } from './config.js';

// Relative to the page, so the link works on the live domain and inside the hosted test build.
export const shareUrl = (design, base = location.href) => new URL(`view.html#d=${encodeDesign(design)}`, base).href;

export function qrSVG(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
}

/** Goes to the events inbox for now; it should reach the seller who made the site once links carry a seller. */
const talkUrl = (club, url) => `mailto:${TALK_EMAIL}?subject=${encodeURIComponent(`Let's talk about the ${club} website`)}&body=${encodeURIComponent(`Hi,\n\nI'd like to talk about this site for ${club}:\n${url}\n\n`)}`;
const BAR = (design, url) => `<div class="vw-bar"><img src="assets/brand/logo-white.svg" alt="LeagueApps" width="120" height="29"><p>${esc(design.name)}, built with the Design Shop</p><a class="btn ghost vw-build" href="${esc(withSource(phoneUrl(design.sport || DEFAULT_SPORT), { kind: 'shared' }))}">Build your own</a><a class="btn go" id="talk" href="${esc(talkUrl(design.name, url))}">Talk to us</a></div>`;

export function renderView(hash, url = location.href) {
  const m = /[#&]d=([A-Za-z0-9_-]+)/.exec(hash || '');
  const design = m ? decodeDesign(m[1]) : null;
  if (!design || !design.name) {
    return `<main class="vw-empty"><img src="assets/brand/logo-white.svg" alt="LeagueApps" width="180" height="43"><h1>This site link didn't come through.</h1><p>Build your club's site in about a minute and we'll send you a fresh link.</p><a class="btn go" href="./#phone">Build your own</a></main>`;
  }
  return `<div class="vw-site">${renderHome(design)}</div>${BAR(design, url)}`;
}
