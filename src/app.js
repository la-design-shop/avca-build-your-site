import { createFlow, getMode, isKiosk, CAMERA } from './flow.js';
import { mountPreview } from './preview.js';
import { showToast } from './toast.js';
import { ROLES, SIZES, PLATFORMS, WEBSITES, TIMINGS } from './leads.js';
import { renderHome, TEMPLATE_META } from './templates/index.js';
import { PALETTES } from './color.js';
import { crestSVG, MARKS, MARK_GROUPS, LOGO_CREST } from './crest.js';
import { processLogo, beginLogoStore, LOGO_TYPES } from './logo.js';
import { esc } from './escape.js';
import { STYLES } from './state.js';
import { animateIn, wireInteractions } from './motion.js';
import { hooks } from './hooks.js';
import { armFullscreen } from './fullscreen.js';
import { startErrorReporting } from './errors.js';
import { startVitals } from './vitals.js';
import { paletteSwatch, styleCard } from './swatch.js';
import { preloadImages, revealWhenReady } from './boot.js';
import { samplesFor, attractShots, shotSrc } from './samples.js';
import { sportInfo, SPORT_IDS } from './sports.js';
import { getSport, sportIsFixed, phoneUrl, armAdmin, showAdmin } from './admin.js';
import { settings, watchSettings, isStaffDevice } from './settings.js';
import { readSource, asksForContact, withSource } from './source.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const mode = getMode(location.search, window.innerWidth, location.hash);
const kiosk = isKiosk(mode, location.search, location.hash);
// What this link is for (source.js) labels its leads and decides whether it asks for contact details.
const source = readSource(location.search, { kiosk, eventName: settings().event_name });
const conf = { ...settings(), lead_form: asksForContact(source.kind, settings().lead_form) }; // loaded by main.js before this module runs
const sport = getSport(location.search, undefined, conf.default_sport);
const fixed = sportIsFixed(location.search);
// A sport link or a saved sport only preselects, except on a kiosk, where an admin's choice is final.
const offered = SPORT_IDS.filter((id) => conf.sports.includes(id) || id === sport);
const chooseSport = conf.choose_sport && !(kiosk && fixed) && offered.length > 1;
app.classList.add(`mode-${mode}`);
if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.body.classList.add('no-motion');

const BUILD = ['style', 'name', 'colors', 'crest'];
const NEXT_LABEL = { style: 'Use this site', name: 'Next: colors', colors: 'Next: crest', crest: 'See my site' };
const SEND_LABEL = conf.lead_form ? 'Send it to my phone' : 'Get my link';

let device = mode === 'phone' ? 'phone' : 'desktop';
let lastStep = null;
let stopReveal = () => {};
let attractTimer = 0;
let counted = false; // each build counts once, however often they go back and change it

const preview = mountPreview($('#preview'), { scroll: true });
const flow = createFlow(update, sport, { leadForm: conf.lead_form });
// Live-event visibility: uncaught errors and iPhone tab crashes are logged to Supabase (client_errors).
startErrorReporting({ mode, getStep: () => flow.step });
if (kiosk) startVitals({ mode, getStep: () => flow.step });

const own = (n) => (/s$/i.test(n) ? `${n}'` : `${n}'s`); // Lancers' site, Cedar Ridge's site
const slug = (n) => (n || '').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourclub';

/* ---------------- panels ---------------- */
const UPLOAD_ICON = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';
let logoBusy = false;

let crestTab = '';
const tabFor = (d) => (d.crest === LOGO_CREST && d.logo ? 'logo' : (MARKS[d.crest] || MARKS[0]).group);

function logoTile(d) {
  return `<div class="logo-slot"><button type="button" class="crest-btn logo-btn has" data-crest="${LOGO_CREST}" aria-pressed="${d.crest === LOGO_CREST}" aria-label="Your logo"><img src="${d.logo}" alt=""><span>Your logo</span></button><button type="button" class="logo-swap" data-logo-pick>Replace</button></div>`;
}

function crestTiles(d) {
  if (crestTab === 'logo' && d.logo) return logoTile(d);
  return MARKS.map((m, i) => (m.group === crestTab ? `<button type="button" class="crest-btn" data-crest="${i}" aria-pressed="${d.crest === i}" aria-label="${m.label}">${crestSVG(d, i)}<span>${m.label}</span></button>` : '')).join('');
}

function crestBody(d) {
  const tabs = [...(d.logo ? [{ id: 'logo', label: 'Your logo' }] : []), ...MARK_GROUPS];
  return `<div class="ctabs" role="tablist">${tabs.map((t) => `<button type="button" role="tab" data-ctab="${t.id}" aria-selected="${crestTab === t.id}">${t.label}</button>`).join('')}</div>`
    + `<div class="crests${crestTab === 'logo' ? ' one' : ''}">${crestTiles(d)}</div>`
    + `<div class="logo-line">${logoBusy ? '<span class="logo-link">Reading your logo</span>' : `<button type="button" class="logo-link" data-logo-pick>${UPLOAD_ICON}${d.logo ? 'Upload a different logo' : 'Have your logo? Upload it'}</button>`}${crestTab === 'mascots' ? '<small class="art-credit">Mascot art: game-icons.net, CC BY 3.0</small>' : ''}</div>`
    + '<p class="logo-err" id="logo-err" role="alert"></p>';
}

const LOGO_ERRORS = {
  type: "That file type won't work here. Try a PNG, JPG or SVG.",
  size: 'That file is too big. Try one under 10 MB.',
  read: "We couldn't read that file. Try another one.",
};

async function takeLogo(file) {
  if (!file || logoBusy) return;
  const err = $('#logo-err');
  if (err) err.textContent = '';
  logoBusy = true; renderCrestBody();
  try {
    const logo = await processLogo(file);
    logoBusy = false;
    crestTab = 'logo';
    flow.set({ logo, crest: LOGO_CREST });
    renderCrestBody();
    beginLogoStore(logo); // upload now, while they keep building, so it is stored well before they hit send
  } catch (e) {
    logoBusy = false; renderCrestBody();
    const box = $('#logo-err');
    if (box) box.textContent = LOGO_ERRORS[e.message] || LOGO_ERRORS.read;
  }
}

function stepHeader(step, title, sub) {
  const n = BUILD.indexOf(step) + 1;
  return `<div class="step-no"><b aria-hidden="true">0${n}</b><span>Step ${n} of ${BUILD.length}</span></div><h2>${title}</h2><p class="sub">${sub}</p>`;
}

/** On the start screen and in step 1, when the settings let people choose: one tap switches previews, words and photos. */
const sportPicker = (d) => (chooseSport ? `<div class="sports" role="group" aria-label="Your sport">${offered.map((id) => `<button type="button" data-sport="${id}" aria-pressed="${id === d.sport}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sportInfo(id).glyph}</svg>${sportInfo(id).label}</button>`).join('')}</div>` : '');

function renderPanel(step) {
  const d = flow.design;
  const panel = $('#panel');
  let html = '';
  if (step === 'style') {
    html = stepHeader(step, 'Pick your starting site', 'Five real sites the Design Shop built for clubs like yours.')
      + `${sportPicker(d)}<div class="styles">${STYLES.map((s) => styleCard(s, d, TEMPLATE_META[s])).join('')}</div>`;
  } else if (step === 'name') {
    html = stepHeader(step, 'Put your name on it', 'Watch it land on your homepage as you type.')
      + `<label class="field"><span>Club name</span><input id="f-name" autocomplete="off" data-1p-ignore data-lpignore="true" data-bwignore maxlength="48" placeholder="${sportInfo(d.sport).placeholder}" value="${esc(d.name)}"></label>`
      + `<label class="field"><span>Your Est. line (optional)</span><input id="f-est" autocomplete="off" data-1p-ignore data-lpignore="true" data-bwignore maxlength="24" placeholder="Est. 2009" value="${esc(d.est)}"><small>A founding year or a short motto. It shows up in your hero.</small></label>`;
  } else if (step === 'colors') {
    html = stepHeader(step, 'Your club colors', 'Classic college pairs, or dial in your exact colors.')
      + `<div class="palettes">${PALETTES.map((p) => paletteSwatch(p, d)).join('')}</div>`
      + `<div class="custom">${['primary', 'secondary'].map((k) => `<div class="swatch"><input type="color" data-color="${k}" value="${d[k]}" aria-label="${k} color"><div><label>${k === 'primary' ? 'Main color' : 'Accent color'}</label><input type="text" data-hex="${k}" value="${d[k]}" maxlength="7" spellcheck="false"></div></div>`).join('')}</div>`;
  } else if (step === 'crest') {
    crestTab = tabFor(d);
    html = stepHeader(step, 'Your crest', 'Pick a mark in your colors. Your real logo goes in when we build the site.')
      + `<div id="crest-body">${crestBody(d)}</div><input type="file" id="f-logo" accept="${LOGO_TYPES.join(',')}" hidden>`;
  }
  panel.innerHTML = `<div class="panel">${html}</div>`;
  const nameInput = $('#f-name');
  if (nameInput && mode === 'booth') setTimeout(() => nameInput.focus(), 60);
}

function syncPanel(step) {
  const d = flow.design;
  const panel = $('#panel');
  panel.querySelectorAll('[data-style]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.style === d.style)));
  panel.querySelectorAll('[data-pal]').forEach((b) => { const p = PALETTES.find((x) => x.id === b.dataset.pal); b.setAttribute('aria-pressed', String(p.primary === d.primary && p.secondary === d.secondary)); });
  panel.querySelectorAll('[data-crest]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.crest) === d.crest)));
  panel.querySelectorAll('[data-color]').forEach((i) => { if (document.activeElement !== i) i.value = d[i.dataset.color]; });
  panel.querySelectorAll('[data-hex]').forEach((i) => { if (document.activeElement !== i) i.value = d[i.dataset.hex]; });
  if (step === 'crest') {
    panel.querySelectorAll('[data-crest]').forEach((b) => {
      const i = Number(b.dataset.crest);
      if (i !== LOGO_CREST) b.innerHTML = `${crestSVG(d, i)}<span>${MARKS[i].label}</span>`;
    });
  }
}

function renderCrestBody() {
  const box = $('#crest-body');
  if (box) box.innerHTML = crestBody(flow.design);
}

/* ---------------- attract ---------------- */
function startAttract() {
  // Still images of the samples (see samples.js): the kiosk crossfades between them with a slow pan,
  // nothing is rebuilt, so the screen stays smooth on modest hardware.
  const box = $('#attract-preview');
  const showing = flow.design.sport;
  const samples = samplesFor(showing);
  if (box.dataset.sport !== showing) { box.dataset.sport = showing; box.innerHTML = `<div class="shots">${attractShots(mode, showing)}</div>`; }
  const picker = $('#attract-sports');
  picker.hidden = kiosk || !chooseSport; // the kiosk's start screen is one big button; it asks in step 1
  if (!picker.hidden) picker.innerHTML = `<p>Your sport</p>${sportPicker(flow.design)}`;
  const shots = [...box.querySelectorAll('.shot')];
  let k = 0;
  const caption = () => { $('#attract-cap').textContent = `${TEMPLATE_META[samples[k % samples.length].style].label} style, built by the Design Shop`; };
  // Phone only: the single image drifts the whole page and back. The kiosk images stay still.
  const pan = (img) => {
    if (shots.length > 1) return;
    img.style.setProperty('--pan', `${-Math.max(0, img.clientHeight - box.clientHeight)}px`);
  };
  shots.forEach((img) => { if (img.complete) pan(img); else img.addEventListener('load', () => pan(img), { once: true }); });
  shots.forEach((img, i) => img.classList.toggle('on', i === 0));
  shots.slice(0, 2).forEach((img) => { if (!img.getAttribute('src')) img.src = img.dataset.src; });
  caption();
  clearInterval(attractTimer);
  if (shots.length > 1) {
    attractTimer = setInterval(() => {
      const prev = shots[k % shots.length];
      prev.classList.remove('on');
      k += 1;
      const next = shots[k % shots.length];
      const after = shots[(k + 1) % shots.length];
      if (!next.getAttribute('src')) next.src = next.dataset.src;
      next.classList.add('on');
      caption();
      // After the fade, unload the one that left and start loading the one after next (two decoded at most).
      setTimeout(() => {
        if (!prev.classList.contains('on') && prev !== after) prev.removeAttribute('src');
        if (!after.getAttribute('src')) after.src = after.dataset.src;
      }, 800);
    }, 6000);
  }
  const qr = kiosk ? hooks.qr(withSource(phoneUrl(fixed ? sport : null), source)) : '';
  const qrBox = $('#attract-qr');
  qrBox.hidden = !qr;
  if (qr) qrBox.innerHTML = `<div class="qr">${qr}</div><p>Point your camera here</p>`;
}

// Start-screen copy from the canvas mockups: the booth hooks people walking past, the phone gets going.
function setAttractCopy() {
  const booth = kiosk;
  $('#attract-eyebrow').textContent = conf.event_name ? `The Design Shop at ${conf.event_name}` : 'The Design Shop';
  $('#send').textContent = SEND_LABEL;
  $('#attract-title').textContent = booth ? "Your club's new website in 60 seconds." : "Build your club's website in 60 seconds.";
  $('#attract-lede').textContent = booth ? "Scan the code, pick a style, add your name and colors. It's yours to keep." : 'Pick a style, add your name and colors, and keep the link.';
  $('#start').textContent = booth ? 'Build it with us' : 'Start building';
  $('#attract-note').hidden = !booth;
}
setAttractCopy();

/* ---------------- reveal ---------------- */
function showReveal() {
  const d = flow.design;
  const box = $('#reveal');
  box.hidden = false;
  preview.clear();
  $('#reveal-title').textContent = `This is ${own(d.name)} new site.`;
  const scroller = $('#reveal-scroll');
  const canvas = $('#reveal-canvas');
  const w = mode === 'phone' ? 390 : 1440;
  canvas.style.width = `${w}px`;
  canvas.innerHTML = renderHome(d);
  scroller.scrollTop = 0;
  const fit = () => {
    const s = scroller.clientWidth / w;
    canvas.style.transform = `scale(${s})`;
    canvas.parentElement.style.height = `${canvas.scrollHeight * s}px`;
  };
  fit();
  stopReveal();
  const stopAnim = animateIn(canvas, scroller);
  const unwire = wireInteractions(canvas, (msg) => showToast(box, msg));
  // slow guided scroll through the page, like a showcase reel
  let raf = 0; let alive = true;
  const halt = () => { alive = false; cancelAnimationFrame(raf); };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((ev) => scroller.addEventListener(ev, halt, { once: true, passive: true }));
  const startAt = performance.now() + 2800;
  let prev = 0;
  const step = (t) => {
    if (!alive) return;
    if (t > startAt) {
      const dt = prev ? t - prev : 16;
      scroller.scrollTop += (dt / 1000) * 110;
      if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) return;
    }
    prev = t > startAt ? t : 0;
    raf = requestAnimationFrame(step);
  };
  if (!document.body.classList.contains('no-motion')) raf = requestAnimationFrame(step);
  window.addEventListener('resize', fit);
  stopReveal = () => { halt(); stopAnim(); unwire(); window.removeEventListener('resize', fit); };
}

function hideReveal() { stopReveal(); $('#reveal').hidden = true; $('#reveal-canvas').innerHTML = ''; }

/* ---------------- lead + done ---------------- */
const QUESTIONS = {
  role: ['Your role', ROLES],
  size: ['Club size', SIZES],
  platform: ['What do you register players with today?', PLATFORMS],
  websiteToday: ['Your website today', WEBSITES],
  timing: ['When are you looking to launch?', TIMINGS],
};
const chipGroup = (key, l) => `<div class="field"><span>${QUESTIONS[key][0]}</span><div class="chips" data-key="${key}">${QUESTIONS[key][1].map((v) => `<button type="button" class="chip" data-chip="${esc(v)}" aria-pressed="${l[key] === v}">${esc(v)}</button>`).join('')}</div></div>`;
const demoToggle = (l) => `<label class="toggle"><input type="checkbox" name="wantsDemo" ${l.wantsDemo ? 'checked' : ''}>Book a 15-minute demo of the real build</label>`;
const FINE = '<p class="fine">We only use this to send your site and follow up about it.</p>';

function bindChips(form) {
  form.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-chip]');
    if (!chip) return;
    const group = chip.closest('[data-key]');
    flow.setLead({ [group.dataset.key]: chip.dataset.chip });
    group.querySelectorAll('[data-chip]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  });
}

function showLead() {
  const d = flow.design;
  if (!flow.lead.clientId) flow.setLead({ clientId: (crypto.randomUUID && crypto.randomUUID()) || '' });
  flow.setLead({ source: source.kind, campaign: source.campaign });
  const l = flow.lead;
  const sheet = $('#sheet');
  sheet.hidden = false;
  const contact = `<label class="field"><span>Your name</span><input name="name" autocomplete="name" value="${esc(l.name)}" required></label>
    <label class="field"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" value="${esc(l.email)}" required></label>`;
  const hp = '<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>';
  sheet.innerHTML = mode === 'booth'
    ? `<div class="sheet-card"><form id="lead-form" novalidate>
      <h2>Where should we send ${esc(own(d.name))} site?</h2>
      <p class="sub">Scan to take the link home. A few taps help us follow up with the right next step.</p>
      ${contact}${['role', 'size', 'platform', 'websiteToday', 'timing'].map((k) => chipGroup(k, l)).join('')}${demoToggle(l)}${hp}
      <p class="err" id="lead-err" role="alert"></p>
      <div class="done-actions"><button type="button" class="btn ghost" id="lead-back">Back to my site</button><button type="submit" class="btn go" id="lead-send">Send my site</button></div>${FINE}
    </form></div>`
    : `<div class="sheet-card"><form id="lead-form" novalidate>
      <p class="step-tag">1 of 2</p>
      <h2>Where should we send ${esc(own(d.name))} site?</h2>
      <p class="sub">Your link shows on the next screen, and our team follows up by email.</p>
      ${contact}${chipGroup('role', l)}${hp}
      <p class="err" id="lead-err" role="alert"></p>
      <div class="done-actions"><button type="button" class="btn ghost" id="lead-back">Back</button><button type="submit" class="btn go" id="lead-send">Send my site</button></div>${FINE}
    </form></div>`;
  const form = $('#lead-form');
  if (mode === 'booth') setTimeout(() => form.name.focus(), 80);
  bindChips(form);
  $('#lead-back').addEventListener('click', () => flow.back());
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    flow.setLead({ name: form.name.value.trim(), email: form.email.value.trim(), club: d.name, website: form.website.value, ...(form.wantsDemo ? { wantsDemo: form.wantsDemo.checked } : {}) });
    const v = hooks.validate(flow.lead);
    if (!v.ok) { $('#lead-err').textContent = Object.values(v.errors)[0]; return; }
    const btn = $('#lead-send');
    btn.disabled = true; btn.textContent = 'Sending';
    // store their own logo first (4 s max) so the take-home link shows it; the lead goes out either way
    const ready = await hooks.prepareLogo(flow.design);
    if (ready.logo !== flow.design.logo) flow.set({ logo: ready.logo });
    const result = await hooks.submit(flow.lead, flow.design, mode, mode === 'booth' ? 'full' : 'contact');
    app.dataset.saved = result;
    if (mode === 'booth') flow.next(); else showDetails();
  });
}

/** Phone step 2: optional answers that shape the follow-up. */
function showDetails() {
  const l = flow.lead;
  const sheet = $('#sheet');
  sheet.innerHTML = `<div class="sheet-card"><form id="details-form" novalidate>
    <p class="step-tag">2 of 2, optional</p>
    <h2>Your link is ready.</h2>
    <p class="sub">Four taps so our follow-up fits your club.</p>
    ${['size', 'platform', 'websiteToday', 'timing'].map((k) => chipGroup(k, l)).join('')}${demoToggle(l)}
    <div class="done-actions"><button type="button" class="btn ghost" id="details-skip">Skip</button><button type="submit" class="btn go" id="details-send">Finish</button></div>
  </form></div>`;
  const form = $('#details-form');
  bindChips(form);
  sheet.querySelector('.sheet-card').scrollTop = 0;
  $('#details-skip').addEventListener('click', () => flow.next());
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    flow.setLead({ wantsDemo: form.wantsDemo.checked });
    const btn = $('#details-send');
    btn.disabled = true; btn.textContent = 'Saving';
    await hooks.submitDetails(flow.lead, flow.design, mode);
    flow.next();
  });
}

/* ---------------- guided walkthrough (booth) ---------------- */
const GUIDE = [
  {
    kicker: 'How the Design Shop works', title: 'From this mockup to your live site.',
    sub: 'The same team that made these styles builds yours. Four steps, one point of contact the whole way.',
    body: () => `<ol class="g-steps">${[
      ['Kickoff', 'We learn your programs, your season and how families find you today.'],
      ['Design', 'Your colors and crest on a layout proven across Design Shop sites, like the one you just built.'],
      ['Build', 'We build it on WordPress with LeagueApps registration wired in, and load your content.'],
      ['Launch', 'We launch, train your staff and stay on call. Video tutorials cover everyday edits.'],
    ].map(([h, p], i) => `<li><b>0${i + 1}</b><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`,
    next: 'Next: custom builds',
  },
  {
    kicker: 'Custom development', title: "When a template isn't enough, we build it.",
    sub: 'Custom features that read live from LeagueApps, so your site keeps itself up to date. Built once in our own toolkit, tested across partner sites.',
    body: () => `<ul class="g-tiles">${[
      ['Registration', 'Families find a LeagueApps program and sign up without leaving your site.'],
      ['Standings', 'Tables that update after every game, no copy and paste.'],
      ['Staff directory', 'Coach cards with photos and bios, one tap to open.'],
      ['Program finder', 'Families filter by age, season and location to find their fit.'],
      ['Location maps', 'Every club, gym and field on one searchable map.'],
      ['Events and tournaments', 'Dates, details and registration links in one place.'],
    ].map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`,
    next: 'Next: our stack',
  },
  {
    kicker: 'Our stack', title: 'How we build, host and measure.',
    sub: 'Proven tools, one team responsible for all of it.',
    body: () => `<div class="g-stats"><p><b>1,400+</b>club sites built and running</p><p><b>20</b>new launches a month, on average</p></div>
      <div class="g-stack">${[
      ['Build', ['WordPress', 'Beaver Builder', 'ACF Pro', 'Design Shop Toolkit modules']],
      ['Host', ['Managed WordPress hosting', 'WP Engine and Flywheel', 'Your own domain']],
      ['Register and measure', ['LeagueApps registration built in', 'Google Analytics 4', 'Google Tag Manager', 'Meta Pixel conversion tracking']],
    ].map(([h, items]) => `<div><h3>${h}</h3><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>`,
    next: SEND_LABEL,
  },
];
let guidePage = 0;

function showGuide(i = 0) {
  guidePage = i;
  const g = GUIDE[i];
  const box = $('#guide');
  box.hidden = false;
  box.innerHTML = `<div class="g-card">
    <header class="g-top"><img class="la-logo" src="assets/brand/logo-white.svg" alt="LeagueApps" width="130" height="31"><span>The Design Shop</span><button type="button" class="btn ghost g-close" id="g-close">Back to the site</button></header>
    <p class="g-kicker">${g.kicker}</p><h2>${g.title}</h2><p class="g-sub">${g.sub}</p>${g.body()}
    <footer class="g-nav"><span class="g-dots">${GUIDE.map((_, n) => `<i class="${n === i ? 'on' : ''}"></i>`).join('')}</span><button type="button" class="btn ghost" id="g-back">Back</button><button type="button" class="btn go" id="g-next">${g.next}</button></footer>
  </div>`;
  $('#g-close').addEventListener('click', hideGuide);
  $('#g-back').addEventListener('click', () => (i === 0 ? hideGuide() : showGuide(i - 1)));
  $('#g-next').addEventListener('click', () => { if (i < GUIDE.length - 1) showGuide(i + 1); else { hideGuide(); finish(); } });
  $('#g-next').focus({ preventScroll: true });
}
function hideGuide() {
  const box = $('#guide');
  if (box.hidden) return;
  box.hidden = true; box.innerHTML = '';
  if (flow.step === 'reveal') $('#guide-btn').focus({ preventScroll: true });
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#guide').hidden) hideGuide(); });

function showDone() {
  const d = flow.design;
  const sheet = $('#sheet');
  sheet.hidden = false;
  const queued = app.dataset.saved === 'queued';
  const links = (label, url) => `<p class="done-url">${esc(label.replace(/^https?:\/\//, ''))}</p><div class="done-actions done-links"><a class="btn go" href="${esc(url.includes('#') ? url : `${url}?own=1`)}" target="_blank" rel="noopener">Open my site</a><button type="button" class="btn ghost" id="copy">Copy link</button></div>`;
  const status = !conf.lead_form ? '' : `<span class="status">${queued ? 'Saved on this device. It sends as soon as we have signal.' : 'Sent to the Design Shop team'}</span>`;
  // An uploaded logo that never reached storage can't travel in the link, so say so before they share it.
  const lostLogo = !conf.lead_form && d.crest === LOGO_CREST && d.logo.startsWith('data:') ? "<p class=\"err\">Your logo didn't upload, so the link shows a crest instead. Check your connection, go back and try again.</p>" : '';
  sheet.innerHTML = `<div class="sheet-card">
    ${status}
    <h2>It's yours.</h2>
    <p class="sub">${mode === 'booth' ? `Scan to open ${esc(own(d.name))} site on your phone.` : 'Save the link and share it with your board.'}</p>
    <div id="done-link"><p class="sub">Making your link</p></div>
    ${lostLogo}${conf.lead_form ? '<p class="sub">Our Design Shop team will reach out to walk you through launching it.</p>' : ''}
    <div class="done-actions">${conf.lead_form ? '' : '<button type="button" class="btn ghost" id="done-back">Back to my site</button>'}<button type="button" class="btn ghost" id="again">${mode === 'booth' ? 'Build another' : 'Start over'}</button></div>
  </div>`;
  const doneBack = $('#done-back');
  if (doneBack) doneBack.addEventListener('click', () => flow.back());
  $('#again').addEventListener('click', () => flow.reset());
  hooks.shareUrl(d, source.kind).then((url) => {
    const box = $('#done-link');
    if (!box || flow.step !== 'done' || flow.design !== d) return; // they moved on while it was being made
    const short = url.length < 90;
    const qr = mode === 'booth' ? hooks.qr(url) : '';
    box.innerHTML = `${qr ? `<div class="done-qr">${qr}</div>` : ''}${kiosk ? '' : links(short ? url : 'Your link is ready', url)}`;
    const copy = $('#copy');
    if (copy) copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(url); copy.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('.done-url')); } });
  });
}

function hideSheet() { const s = $('#sheet'); s.hidden = true; s.innerHTML = ''; }

/** Leave the finished site: to the contact form, or straight to the link when the form is turned off. */
async function finish() {
  if (conf.lead_form) { flow.next(); return; }
  const btn = $('#send');
  if (btn.disabled) return;
  btn.disabled = true; btn.textContent = 'Making your link';
  const ready = await hooks.prepareLogo(flow.design); // so the link shows their own logo
  btn.disabled = false; btn.textContent = SEND_LABEL;
  if (flow.step !== 'reveal') return; // they went back to change something
  if (ready.logo !== flow.design.logo) flow.set({ logo: ready.logo });
  flow.next();
}

/* ---------------- main update ---------------- */
function update() {
  const step = flow.step;
  const d = flow.design;
  app.dataset.step = step;
  const changed = step !== lastStep;

  if (step === 'attract') { if (changed) { hideReveal(); hideSheet(); preview.clear(); startAttract(); } }
  else if (changed && lastStep === 'attract') clearInterval(attractTimer);

  if (BUILD.includes(step)) {
    if (changed) { hideReveal(); hideSheet(); renderPanel(step); } else syncPanel(step);
    preview.render(d, { device, zone: CAMERA[step].zone });
    $('#url').textContent = `${slug(d.name)}.com`;
    const next = $('#next');
    next.textContent = NEXT_LABEL[step];
    next.disabled = step === 'name' && !d.name.trim();
  }
  if (step !== 'reveal' && changed) hideGuide();
  if (step === 'attract') counted = false;
  if (step === 'reveal' && changed) { hideSheet(); showReveal(); if (!counted) { counted = true; hooks.countBuilt(source.kind, d.sport); } }
  if (step === 'lead' && changed) { if ($('#reveal').hidden) showReveal(); showLead(); }
  if (step === 'done' && changed) showDone();
  lastStep = step;
}

/* ---------------- events ---------------- */
$('#attract-sports').addEventListener('click', (e) => {
  e.stopPropagation(); // a tap anywhere else on the start screen starts the build
  const b = e.target.closest('[data-sport]');
  if (!b || b.dataset.sport === flow.design.sport) return;
  flow.setSport(b.dataset.sport);
  startAttract();
  $(`#attract-sports [data-sport="${b.dataset.sport}"]`).focus({ preventScroll: true });
});
$('#attract').addEventListener('click', () => { if (flow.step === 'attract') flow.next(); });
$('#next').addEventListener('click', () => flow.next());
$('#back').addEventListener('click', () => flow.back());
$('#edit').addEventListener('click', () => flow.go('style'));
$('#send').addEventListener('click', finish);
$('#guide-btn').addEventListener('click', () => showGuide(0));
document.querySelectorAll('[data-device]').forEach((b) => b.addEventListener('click', () => {
  device = b.dataset.device;
  document.querySelectorAll('[data-device]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  preview.render(flow.design, { device });
}));
document.querySelectorAll('[data-device]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.device === device)));

$('#panel').addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.sport) { if (kiosk) flow.set({ sport: t.dataset.sport }); else flow.setSport(t.dataset.sport); const top = $('#panel').scrollTop; renderPanel('style'); $('#panel').scrollTop = top; $(`#panel [data-sport="${t.dataset.sport}"]`).focus({ preventScroll: true }); return; }
  if (t.dataset.style) flow.set({ style: t.dataset.style });
  if (t.dataset.pal) { const p = PALETTES.find((x) => x.id === t.dataset.pal); flow.set({ primary: p.primary, secondary: p.secondary }); }
  if ('logoPick' in t.dataset) { $('#f-logo').click(); return; }
  if (t.dataset.ctab) { crestTab = t.dataset.ctab; renderCrestBody(); return; }
  if (t.dataset.crest) flow.set({ crest: Number(t.dataset.crest) });
});
$('#panel').addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'f-name') flow.set({ name: t.value });
  if (t.id === 'f-est') flow.set({ est: t.value });
  if (t.dataset.color) flow.set({ [t.dataset.color]: t.value.toUpperCase() });
  if (t.dataset.hex && /^#[0-9a-f]{6}$/i.test(t.value)) flow.set({ [t.dataset.hex]: t.value.toUpperCase() });
});
$('#panel').addEventListener('change', (e) => {
  if (e.target.id !== 'f-logo') return;
  takeLogo(e.target.files && e.target.files[0]);
  e.target.value = '';
});
// Booth laptop: drop a logo file anywhere on the panel, or paste one copied from the club's site.
$('#panel').addEventListener('dragover', (e) => { if (flow.step === 'crest') { e.preventDefault(); $('#panel').classList.add('drop'); } });
$('#panel').addEventListener('dragleave', () => $('#panel').classList.remove('drop'));
$('#panel').addEventListener('drop', (e) => {
  $('#panel').classList.remove('drop');
  if (flow.step !== 'crest') return;
  e.preventDefault();
  takeLogo(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
});
document.addEventListener('paste', (e) => {
  if (flow.step !== 'crest') return;
  const item = [...((e.clipboardData && e.clipboardData.items) || [])].find((i) => i.kind === 'file' && i.type.startsWith('image/'));
  if (item) { e.preventDefault(); takeLogo(item.getAsFile()); }
});
$('#panel').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); flow.next(); } });

if (kiosk) { hooks.idle(flow, mode); watchSettings(flow); }
// Admin panel: hold the logo on the kiosk's start screen for two seconds, or open any link with ?admin=1.
const openAdmin = () => showAdmin($('#admin'), fixed ? sport : null);
// Staff shortcut to the settings page. Never on the kiosk, where visitors would tap it (hold the logo there).
$('#gear').hidden = kiosk || !isStaffDevice();
if (kiosk) armAdmin($('#attract .la-logo'), openAdmin);
if (new URLSearchParams(location.search).has('admin')) openAdmin();
armFullscreen(document, kiosk ? 'booth' : 'phone');
hooks.flush();
update();
// Fade in once the right copy, fonts and the first start-screen images are ready, so a slow machine never
// shows the wrong copy, an empty preview or photos popping in. Phones only wait for fonts (memory).
revealWhenReady([
  document.fonts ? document.fonts.ready : null,
  preloadImages(shotSrc(mode, sport).slice(0, 2), 2500),
], 3000);
