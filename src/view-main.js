import { renderView } from './view.js';
import { animateIn } from './motion.js';

const root = document.getElementById('view');
const draw = () => { root.innerHTML = renderView(location.hash); animateIn(root); };
draw();
window.addEventListener('hashchange', draw);
