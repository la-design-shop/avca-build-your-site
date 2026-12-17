import { renderView } from './view.js';
import { animateIn, wireInteractions } from './motion.js';
import { showToast } from './toast.js';
import { startErrorReporting } from './errors.js';

startErrorReporting({ mode: 'phone', getStep: () => 'take-home' });

const root = document.getElementById('view');
let unwire = () => {};
const draw = () => {
  unwire();
  root.innerHTML = renderView(location.hash);
  animateIn(root);
  const site = root.querySelector('.vw-site');
  if (site) unwire = wireInteractions(site, (msg) => showToast(document.body, msg));
};
draw();
window.addEventListener('hashchange', draw);
