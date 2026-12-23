import { SPORT_IDS, SPORT_INFO } from './sports.js';
import { fetchSettings, setStaffDevice, normalizeSettings, signIn, setPasscode, saveSettings, fetchCounts } from './settings.js';
import { sportUrl } from './admin.js';
import { SHORT_HOST } from './config.js';
import { withSource, campaignSlug } from './source.js';
import { tally } from './counts.js';
import { esc } from './escape.js';

const root = document.getElementById('settings');
const $ = (s) => root.querySelector(s);
const setupCode = (/[#&]setup=([A-Za-z0-9_-]+)/.exec(location.hash) || [])[1];
// Kept for this tab only, so going back and forth to the builder doesn't ask again. Closing the tab signs out.
const TAB_KEY = 'ds:pass';
const tab = { get: () => { try { return sessionStorage.getItem(TAB_KEY) || ''; } catch { return ''; } }, set: (v) => { try { if (v) sessionStorage.setItem(TAB_KEY, v); else sessionStorage.removeItem(TAB_KEY); } catch { /* blocked: sign in each time */ } } };
let passcode = '';
let saved = null;
let draft = null;
let counts = null; // null until they load, false when they can't be read
let span = 'recent';
let linkSport = ''; // the links below open in this sport; blank follows "shows first"
let campaign = '';

const SAYS = {
  wrong: "That passcode isn't right.",
  locked: 'Too many wrong tries. Wait five minutes, then try again.',
  unset: 'No passcode is set yet. Open the one-time setup link first.',
  bad_code: 'This setup link was already used. Ask for a new one.',
  too_short: 'Use at least 8 characters.',
  invalid: "Those settings weren't accepted. Check the event name has no < or > in it.",
  offline: "Couldn't reach the server, so nothing was saved. Check your connection and try again.",
};
const say = (word) => SAYS[word] || SAYS.offline;
const HEAD = '<header class="set-top"><img class="la-logo" src="assets/brand/logo-white.svg" alt="LeagueApps" width="140" height="33"><span class="ds-tag">The Design Shop</span></header>';

function enter(pass, row) {
  passcode = pass; saved = row; draft = { ...row };
  tab.set(pass); setStaffDevice(true);
  showSettings();
  loadCounts();
}

function showGate(setup) {
  root.innerHTML = `${HEAD}<form class="set-gate" novalidate>
    <h1>${setup ? 'Choose a passcode' : 'Settings'}</h1>
    <p class="set-sub">${setup ? "You'll use it to change settings for the site builder. This link works once." : 'Sign in to change the site builder.'}</p>
    <input type="text" name="user" autocomplete="username" value="design-shop" hidden>
    <label class="field"><span>Passcode</span><input name="pass" type="password" autocomplete="${setup ? 'new-password' : 'current-password'}" maxlength="72" required></label>
    ${setup ? '<label class="field"><span>Type it again</span><input name="again" type="password" autocomplete="new-password" maxlength="72" required></label>' : ''}
    <p class="err" role="alert"></p><button class="btn go" type="submit">${setup ? 'Save passcode' : 'Sign in'}</button></form>`;
  const form = $('form');
  form.pass.focus();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('.err'); const btn = $('button[type=submit]'); const typed = form.pass.value;
    if (setup && typed.length < 8) { err.textContent = SAYS.too_short; return; }
    if (setup && typed !== form.again.value) { err.textContent = "Those two don't match."; return; }
    btn.disabled = true; err.textContent = '';
    const word = setup ? await setPasscode(setupCode, typed) : await signIn(typed);
    const row = word === 'ok' ? await fetchSettings() : null;
    btn.disabled = false;
    if (word === 'ok' && setup) history.replaceState(null, '', location.pathname);
    if (!row) { err.textContent = say(word === 'ok' ? 'offline' : word); return; }
    enter(typed, row);
  });
}

const toggle = (key, title, text) => `<label class="set-row"><span><b>${title}</b><small>${text}</small></span><input type="checkbox" role="switch" data-flag="${key}" ${draft[key] ? 'checked' : ''}></label>`;
const glyph = (id) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SPORT_INFO[id].glyph}</svg>`;
// Links to share always use the current address, even when settings is open on the old one. Local tests keep their own.
const base = () => (location.hostname.endsWith('.vercel.app') ? `${SHORT_HOST}/` : new URL('./', location.href).href);
const LINKS = () => {
  const at = sportUrl(draft.sports.includes(linkSport) ? linkSport : '', base());
  const kiosk = new URL(at); kiosk.searchParams.set('mode', 'booth');
  return [
    ['Sales', 'For sellers. Goes straight to the link, no contact form.', withSource(at, { kind: 'sales' })],
    ['Event', "For visitors' own phones. Asks for contact details.", withSource(at, { kind: 'event' })],
    ['Event kiosk', 'For the big touchscreen. Asks for contact details.', withSource(kiosk, { kind: 'event' })],
    ['Marketing', 'For emails, ads and social. Asks for contact details.', withSource(at, { kind: 'marketing', campaign })],
  ];
};

const KINDS = [['sales', 'Sales'], ['event', 'Event'], ['marketing', 'Marketing'], ['shared', 'From a shared site'], ['', 'Plain link']];
const table = (head, rows) => `<table class="set-table"><thead><tr><th scope="col">${head}</th><th scope="col">Built</th><th scope="col">Opened</th><th scope="col">Leads</th></tr></thead><tbody>${rows.map(([name, r]) => `<tr><th scope="row">${name}</th><td>${r.built}</td><td>${r.opened}</td><td>${r.lead}</td></tr>`).join('')}</tbody></table>`;
function countsHTML() {
  if (counts === null) return '<p class="set-note">Loading</p>';
  if (!counts) return '<p class="set-note">Couldn\'t load the numbers. Reload the page to try again.</p>';
  const names = Object.fromEntries(KINDS);
  const camps = counts.campaigns.filter((c) => Number(c[span]) > 0);
  return `<div class="set-span" role="group" aria-label="Period">${[['recent', 'Last 30 days'], ['total', 'All time']].map(([id, label]) => `<button type="button" class="chip" data-span="${id}" aria-pressed="${span === id}">${label}</button>`).join('')}</div>
    ${table('Link type', tally(counts.rows, 'source', span, KINDS.map(([id]) => id)).map((r) => [names[r.key], r]))}
    ${table('Sport', tally(counts.rows, 'sport', span, SPORT_IDS).map((r) => [SPORT_INFO[r.key].label, r]))}
    ${camps.length ? `<table class="set-table"><thead><tr><th scope="col">Campaign or event</th><th scope="col">Leads</th></tr></thead><tbody>${camps.map((c) => `<tr><th scope="row">${esc(c.name)}</th><td>${Number(c[span])}</td></tr>`).join('')}</tbody></table>` : ''}
    <p class="set-note">Built and opened started counting on December 23, 2026. Opened counts short links, once per browser tab, and skips the "Open my site" button.</p>`;
}
const drawCounts = () => { const box = $('#counts'); if (box) box.innerHTML = countsHTML(); };
async function loadCounts() { counts = null; drawCounts(); counts = (await fetchCounts(passcode)) || false; drawCounts(); }

function showSettings() {
  root.innerHTML = `${HEAD}<nav class="set-nav"><a href="./">Back to the site builder</a><button type="button" id="signout">Sign out</button></nav><h1>Settings</h1><p class="set-sub">Changes apply to everyone the next time they open the site builder. Kiosks pick them up within a minute.</p>
  <section><h2>Sports</h2>
    <p class="set-note">Turn on the sports people can pick, then choose which one shows first.</p>
    <div class="set-sports">${SPORT_IDS.map((id) => `<div class="set-sport"><label><input type="checkbox" data-offer="${id}">${glyph(id)}<b>${SPORT_INFO[id].label}</b></label><label class="first"><input type="radio" name="first" value="${id}">Shows first</label></div>`).join('')}</div>
    ${toggle('choose_sport', 'Let people pick their sport', 'Adds a sport picker to step 1. Off means everyone gets the sport that shows first.')}
  </section>
  <section><h2>Leads</h2>
    ${toggle('lead_form', 'Ask for contact details on the plain link', 'Only for the address with no link type. Sales links never ask. Event and marketing links always do.')}
    ${toggle('sheet_sync', 'Copy leads to the Google Sheet', 'Runs every hour. While it is off, leads are still saved and get copied when you turn it back on.')}
    ${toggle('follow_up_email', 'Send the follow-up email', "Goes from Zay's Gmail with events@leagueapps.com copied, within about an hour. Only people who sign up after you turn it on get one.")}
    <p class="set-note" id="mail-note"></p>
  </section>
  <section><h2>Event</h2>
    <label class="field"><span>Event name</span><input data-event maxlength="60" value="${esc(draft.event_name)}" placeholder="Leave blank when there's no event"><small>Shows on the start screen and in the first line of the follow-up email.</small></label>
  </section>
  <section><h2>Links to share</h2>
    <p class="set-note">Use the one that fits. Each link labels its own leads and numbers.</p>
    <div class="set-pick"><label class="field"><span>Opens in</span><select id="link-sport"></select></label>
    <label class="field"><span>Campaign name (marketing)</span><input id="campaign" maxlength="40" autocomplete="off" placeholder="spring-email" value="${esc(campaign)}"></label></div>
    <ul class="set-links"></ul></section>
  <section><h2>Numbers</h2><div id="counts">${countsHTML()}</div></section>
  <div class="set-bar"><p class="set-status" role="status"></p><button type="button" class="btn ghost" id="undo">Undo</button><button type="button" class="btn go" id="save">Save changes</button></div>`;
  sync();
}

const dirty = () => JSON.stringify(normalizeSettings(draft)) !== JSON.stringify(saved);

function sync(status) {
  root.querySelectorAll('[data-offer]').forEach((i) => {
    const on = draft.sports.includes(i.dataset.offer);
    i.checked = on;
    i.disabled = on && draft.sports.length === 1; // at least one sport stays on
    i.closest('.set-sport').classList.toggle('on', on);
  });
  root.querySelectorAll('[name=first]').forEach((i) => { i.checked = i.value === draft.default_sport; i.disabled = !draft.sports.includes(i.value); });
  const event = draft.event_name.trim();
  $('#mail-note').textContent = draft.follow_up_email ? `The email opens with: "${event ? `Thanks for stopping by the LeagueApps booth at ${event}.` : 'Thanks for building a site with the LeagueApps Design Shop.'}"` : '';
  $('.set-links').innerHTML = LINKS().map(([name, what, url]) => `<li><b>${name}</b><small>${what}</small><span>${esc(url)}</span><button type="button" class="btn ghost" data-copy="${esc(url)}" aria-label="Copy the ${name} link">Copy</button></li>`).join('');
  const pick = $('#link-sport');
  pick.innerHTML = `<option value="">The sport that shows first</option>${draft.sports.map((id) => `<option value="${id}">${SPORT_INFO[id].label}</option>`).join('')}`;
  pick.value = draft.sports.includes(linkSport) ? linkSport : '';
  $('#save').disabled = !dirty(); $('#undo').hidden = !dirty();
  $('.set-status').textContent = status || (dirty() ? 'Not saved yet' : 'Everything is saved');
}

root.addEventListener('input', (e) => {
  const t = e.target;
  if (!draft) return;
  if (t.id === 'link-sport') linkSport = t.value;
  else if (t.id === 'campaign') campaign = campaignSlug(t.value);
  else if (t.dataset.flag) draft[t.dataset.flag] = t.checked;
  else if (t.dataset.offer) {
    draft.sports = SPORT_IDS.filter((id) => (id === t.dataset.offer ? t.checked : draft.sports.includes(id)));
    if (!draft.sports.includes(draft.default_sport)) [draft.default_sport] = draft.sports;
  } else if (t.name === 'first') draft.default_sport = t.value;
  else if ('event' in t.dataset) draft.event_name = t.value;
  else return;
  sync();
});
root.addEventListener('click', async (e) => {
  const copy = e.target.closest('[data-copy]');
  if (copy) {
    try { await navigator.clipboard.writeText(copy.dataset.copy); copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy'; }, 1500); } catch { getSelection().selectAllChildren(copy.previousElementSibling); }
  }
  const per = e.target.closest('[data-span]');
  if (per) { span = per.dataset.span; drawCounts(); $(`[data-span="${span}"]`).focus(); return; }
  if (e.target.id === 'signout') { tab.set(''); setStaffDevice(false); draft = null; saved = null; passcode = ''; showGate(false); return; }
  if (e.target.id === 'undo') { draft = { ...saved }; showSettings(); }
  if (e.target.id === 'save') {
    e.target.disabled = true;
    const sent = normalizeSettings(draft);
    const word = await saveSettings(passcode, sent);
    if (word === 'ok') saved = sent;
    if (word === 'wrong') tab.set(''); // passcode was changed elsewhere
    sync(word === 'ok' && !dirty() ? 'Saved' : word === 'ok' ? '' : say(word));
  }
});
window.addEventListener('beforeunload', (e) => { if (draft && dirty()) e.preventDefault(); });
async function start() {
  const kept = setupCode ? '' : tab.get();
  const row = kept && (await signIn(kept)) === 'ok' ? await fetchSettings() : null;
  if (row) enter(kept, row); else showGate(Boolean(setupCode));
}
start();
