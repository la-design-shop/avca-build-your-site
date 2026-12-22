import { sportInfo } from './sports.js';

/**
 * One palette swatch: main color on top, accent below. Both colors are painted as the button's own
 * background, with no child elements, so a browser's button layout (Safari) can't collapse them to white.
 */
export const paletteSwatch = (p, d) => `<button type="button" class="pal" data-pal="${p.id}" aria-label="${p.label}" title="${p.label}" aria-pressed="${p.primary === d.primary && p.secondary === d.secondary}" style="background-image:linear-gradient(to bottom, ${p.primary} 0 66%, ${p.secondary} 66% 100%)"></button>`;

/**
 * One style choice. The thumbnail is a still capture of the template (assets/thumbs), not a live render:
 * five live desktop homepages at once crashed iPhone Safari's tab on the style step.
 */
export const styleCard = (s, d, meta) => `<button type="button" class="style-card" data-style="${s}" aria-pressed="${d.style === s}"><div class="thumb"><img src="assets/thumbs/${sportInfo(d.sport).assetDir}${s}.webp?v=3" alt="" width="480" height="294" decoding="async"></div><div><b>${meta.label}</b><small>${meta.blurb}</small></div></button>`;
