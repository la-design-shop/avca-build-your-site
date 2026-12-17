/** A short message pill shown inside `host` for a couple of seconds. */
export function showToast(host, text, ms = 2600) {
  let t = host.querySelector(':scope > .site-toast');
  if (!t) {
    t = document.createElement('p');
    t.className = 'site-toast';
    t.setAttribute('role', 'status');
    t.setAttribute('aria-live', 'polite');
    host.appendChild(t);
  }
  t.textContent = text;
  t.classList.remove('show');
  void t.offsetWidth;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), ms);
}
