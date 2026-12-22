import { renderView } from './view.js';
import { animateIn, wireInteractions } from './motion.js';
import { showToast } from './toast.js';
import { startErrorReporting } from './errors.js';
import { slugFrom, openShortLink } from './links.js';

startErrorReporting({ mode: 'phone', getStep: () => 'take-home' });

const OFFLINE = '<main class="vw-empty"><img src="assets/brand/logo-white.svg" alt="LeagueApps" width="180" height="43"><h1>We couldn\'t load this site.</h1><p>Check your connection and try again.</p><button type="button" class="btn go" id="retry">Try again</button></main>';

const root = document.getElementById('view');
let unwire = () => {};
const show = (html) => {
  unwire();
  root.innerHTML = html;
  animateIn(root);
  const site = root.querySelector('.vw-site');
  if (site) unwire = wireInteractions(site, (msg) => showToast(document.body, msg));
};
const draw = async () => {
  const slug = slugFrom(location);
  if (!slug || /[#&]d=/.test(location.hash)) { show(renderView(location.hash)); return; }
  try { show(renderView(`#d=${await openShortLink(slug)}`)); } catch { show(OFFLINE); root.querySelector('#retry').addEventListener('click', draw); }
};
draw();
window.addEventListener('hashchange', draw);
