/**
 * Smooth first paint on slow kiosk hardware.
 * The page starts with <html class="booting"> (hidden by CSS). It fades in once the mode-specific copy,
 * the fonts and the first sample site are in place, so nobody sees the wrong copy or an empty preview.
 * Every wait has a time limit: a slow network never leaves the screen dark.
 */

/** Download and decode each image once (photos are reused across samples and steps). */
export function preloadImages(urls, timeoutMs = 2500) {
  const unique = [...new Set(urls)];
  const all = Promise.all(unique.map((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    return Promise.resolve().then(() => img.decode()).catch(() => {});
  }));
  return Promise.race([all, new Promise((resolve) => setTimeout(resolve, timeoutMs))]);
}

/** Remove the booting class when every gate settles, or after timeoutMs, whichever comes first. */
export function revealWhenReady(gates, timeoutMs = 3000, root = document.documentElement) {
  let done = false;
  const reveal = () => { if (!done) { done = true; root.classList.remove('booting'); } };
  Promise.all(gates.map((g) => Promise.resolve(g).catch(() => {}))).then(reveal);
  setTimeout(reveal, timeoutMs);
}
