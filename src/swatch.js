/**
 * One palette swatch: main color on top, accent below. Both colors are painted as the button's own
 * background, with no child elements, so a browser's button layout (Safari) can't collapse them to white.
 */
export const paletteSwatch = (p, d) => `<button type="button" class="pal" data-pal="${p.id}" aria-label="${p.label}" title="${p.label}" aria-pressed="${p.primary === d.primary && p.secondary === d.secondary}" style="background-image:linear-gradient(to bottom, ${p.primary} 0 66%, ${p.secondary} 66% 100%)"></button>`;
