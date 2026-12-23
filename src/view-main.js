import { renderView } from './view.js';
import { animateIn, wireInteractions } from './motion.js';
import { showToast } from './toast.js';
import { startErrorReporting } from './errors.js';
import { slugFrom, openShortLink } from './links.js';
import { countOpen } from './counts.js';
import { TALK_EMAIL } from './config.js';

startErrorReporting({ mode: 'phone', getStep: () => 'take-home' });

const OFFLINE = '<main class="vw-empty"><img src="assets/brand/logo-white.svg" alt="LeagueApps" width="180" height="43"><h1>We couldn\'t load this site.</h1><p>Check your connection and try again.</p><button type="button" class="btn go" id="retry">Try again</button></main>';

// "Open my site" marks the maker's own look, so it isn't counted. The mark comes off so a copied address is clean.
const own = new URLSearchParams(location.search).has('own');
if (own) { const u = new URL(location.href); u.searchParams.delete('own'); history.replaceState(null, '', u.href); }

const root = document.getElementById('view');
let unwire = () => {};
const show = (html) => {
  unwire();
  root.innerHTML = html;
  animateIn(root);
  const site = root.querySelector('.vw-site');
  if (site) unwire = wireInteractions(site, (msg) => showToast(document.body, msg));
  // A computer with no mail app does nothing on a mail link, so show the address too.
  const talk = root.querySelector('#talk');
  if (talk) talk.addEventListener('click', () => showToast(document.body, `Opening your email. You can also write to ${TALK_EMAIL}`));
};
const draw = async () => {
  const slug = slugFrom(location);
  if (!slug || /[#&]d=/.test(location.hash)) { show(renderView(location.hash)); return; }
  let code;
  try { code = await openShortLink(slug); } catch { show(OFFLINE); root.querySelector('#retry').addEventListener('click', draw); return; }
  show(renderView(`#d=${code}`));
  if (code) countOpen(slug, { own });
};
draw();
window.addEventListener('hashchange', draw);
