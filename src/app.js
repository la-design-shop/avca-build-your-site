import { createFlow, getMode, CAMERA } from './flow.js';
import { mountPreview } from './preview.js';
import { showToast } from './toast.js';
import { renderHome, TEMPLATE_META } from './templates/index.js';
import { SPORT_INFO } from './templates/common.js';
import { PALETTES } from './color.js';
import { crestSVG, sportIcon, MARKS, MARK_GROUPS, LOGO_CREST } from './crest.js';
import { processLogo, LOGO_TYPES } from './logo.js';
import { esc } from './escape.js';
import { STYLES, SPORTS } from './state.js';
import { animateIn, wireInteractions } from './motion.js';
import { hooks } from './hooks.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const mode = getMode(location.search, window.innerWidth);
app.classList.add(`mode-${mode}`);
if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.body.classList.add('no-motion');

const BUILD = ['style', 'name', 'colors', 'crest', 'sport'];
const NEXT_LABEL = { style: 'Use this site', name: 'Next: colors', colors: 'Next: crest', crest: 'Next: sport', sport: 'See my site' };
const PLATFORMS = ['LeagueApps', 'SportsEngine', 'TeamSnap', 'PlayMetrics', 'Other', 'None yet'];
const SAMPLES = [
  { style: 'fountain', name: 'Cedar Ridge VBC', est: 'Est. 2014', sport: 'volleyball', primary: '#0F5132', secondary: '#F2C14E', crest: 4 },
  { style: 'nevada', name: 'Lone Star VBC', est: 'Est. 2009', sport: 'volleyball', primary: '#0B2545', secondary: '#F2B705', crest: 6 },
  { style: 'bolts', name: 'Harbor City Elite', est: 'Est. 1998', sport: 'volleyball', primary: '#5AAEE0', secondary: '#0E1B2A', crest: 10 },
  { style: 'tph', name: 'Summit Volleyball Academy', est: 'Est. 2011', sport: 'volleyball', primary: '#4B1D8F', secondary: '#F2B705', crest: 11 },
  { style: 'tnba', name: 'Westside 18s', est: 'Est. 2005', sport: 'volleyball', primary: '#F26B1D', secondary: '#0B2545', crest: 9 },
];

let device = mode === 'phone' ? 'phone' : 'desktop';
let lastStep = null;
let stopReveal = () => {};
let attractTimer = 0;

const preview = mountPreview($('#preview'), { scroll: true });
const attractPreview = mountPreview($('#attract-preview'));
const flow = createFlow(update);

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
  } catch (e) {
    logoBusy = false; renderCrestBody();
    const box = $('#logo-err');
    if (box) box.textContent = LOGO_ERRORS[e.message] || LOGO_ERRORS.read;
  }
}

function stepHeader(step, title, sub) {
  const n = BUILD.indexOf(step) + 1;
  return `<div class="step-no"><b>0${n}</b><span>of 05</span></div><h2>${title}</h2><p class="sub">${sub}</p>`;
}

function renderPanel(step) {
  const d = flow.design;
  const panel = $('#panel');
  let html = '';
  if (step === 'style') {
    html = stepHeader(step, 'Pick your starting site', 'Five real sites the Design Shop built for clubs like yours.')
      + `<div class="styles">${STYLES.map((s) => `<button type="button" class="style-card" data-style="${s}" aria-pressed="${d.style === s}"><div class="thumb"></div><div><b>${TEMPLATE_META[s].label}</b><small>${TEMPLATE_META[s].blurb}</small></div></button>`).join('')}</div>`;
  } else if (step === 'name') {
    html = stepHeader(step, 'Put your name on it', 'Watch it land on your homepage as you type.')
      + `<label class="field"><span>Club name</span><input id="f-name" maxlength="48" autocomplete="organization" placeholder="Lone Star Volleyball Club" value="${esc(d.name)}"></label>`
      + `<label class="field"><span>Your Est. line (optional)</span><input id="f-est" maxlength="24" placeholder="Est. 2009" value="${esc(d.est)}"><small>A founding year or a short motto. It shows up in your hero.</small></label>`;
  } else if (step === 'colors') {
    html = stepHeader(step, 'Your club colors', 'Classic college pairs, or dial in your exact colors.')
      + `<div class="palettes">${PALETTES.map((p) => `<button type="button" class="pal" data-pal="${p.id}" aria-label="${p.label}" title="${p.label}" aria-pressed="${p.primary === d.primary && p.secondary === d.secondary}"><i style="background:${p.primary}"></i><em style="background:${p.secondary}"></em></button>`).join('')}</div>`
      + `<div class="custom">${['primary', 'secondary'].map((k) => `<div class="swatch"><input type="color" data-color="${k}" value="${d[k]}" aria-label="${k} color"><div><label>${k === 'primary' ? 'Main color' : 'Accent color'}</label><input type="text" data-hex="${k}" value="${d[k]}" maxlength="7" spellcheck="false"></div></div>`).join('')}</div>`;
  } else if (step === 'crest') {
    crestTab = tabFor(d);
    html = stepHeader(step, 'Your crest', 'Pick a mark in your colors. Your real logo goes in when we build the site.')
      + `<div id="crest-body">${crestBody(d)}</div><input type="file" id="f-logo" accept="${LOGO_TYPES.join(',')}" hidden>`;
  } else if (step === 'sport') {
    html = stepHeader(step, 'Your sport', 'We fill the site with programs that fit it.')
      + `<div class="sports">${SPORTS.map((s) => `<button type="button" class="sport-btn" data-sport="${s}" aria-pressed="${d.sport === s}">${sportIcon(s)}<span>${SPORT_INFO[s].label}</span></button>`).join('')}</div>`;
  }
  panel.innerHTML = `<div class="panel">${html}</div>`;
  if (step === 'style') {
    panel.querySelectorAll('.style-card').forEach((card) => {
      const pv = mountPreview(card.querySelector('.thumb'));
      card._pv = pv;
      pv.render({ ...flow.design, style: card.dataset.style }, { device: 'desktop', zone: 'page' });
    });
  }
  const nameInput = $('#f-name');
  if (nameInput && mode === 'booth') setTimeout(() => nameInput.focus(), 60);
}

function syncPanel(step) {
  const d = flow.design;
  const panel = $('#panel');
  panel.querySelectorAll('[data-style]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.style === d.style)));
  panel.querySelectorAll('[data-pal]').forEach((b) => { const p = PALETTES.find((x) => x.id === b.dataset.pal); b.setAttribute('aria-pressed', String(p.primary === d.primary && p.secondary === d.secondary)); });
  panel.querySelectorAll('[data-crest]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.crest) === d.crest)));
  panel.querySelectorAll('[data-sport]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sport === d.sport)));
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
  let k = 0;
  const show = () => {
    const s = SAMPLES[k % SAMPLES.length];
    attractPreview.render(s, { device: mode === 'phone' ? 'phone' : 'desktop', zone: 'page' });
    $('#attract-cap').textContent = `${TEMPLATE_META[s.style].label} style, built by the Design Shop`;
    k += 1;
  };
  show();
  clearInterval(attractTimer);
  attractTimer = setInterval(show, 4500);
  const qr = mode === 'booth' ? hooks.qr(`${location.origin}/?mode=phone`) : '';
  const box = $('#attract-qr');
  box.hidden = !qr;
  if (qr) box.innerHTML = `<div class="qr">${qr}</div><p>Or build it on your phone</p>`;
}

/* ---------------- reveal ---------------- */
function showReveal() {
  const d = flow.design;
  const box = $('#reveal');
  box.hidden = false;
  $('#reveal-title').textContent = `This is ${d.name}'s new site.`;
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
  const startAt = performance.now() + 1600;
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

function hideReveal() { stopReveal(); $('#reveal').hidden = true; }

/* ---------------- lead + done ---------------- */
function showLead() {
  const d = flow.design;
  if (!flow.lead.clientId) flow.setLead({ clientId: (crypto.randomUUID && crypto.randomUUID()) || '' });
  const l = flow.lead;
  const sheet = $('#sheet');
  sheet.hidden = false;
  sheet.innerHTML = `<div class="sheet-card"><form id="lead-form" novalidate>
    <h2>Where should we send ${esc(d.name)}'s site?</h2>
    <p class="sub">We'll send you the link, and our team can show you what launching it takes.</p>
    <label class="field"><span>Your name</span><input name="name" autocomplete="name" value="${esc(l.name)}" required></label>
    <label class="field"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" value="${esc(l.email)}" required></label>
    <label class="field"><span>Club</span><input name="club" value="${esc(l.club || d.name)}" required></label>
    <div class="field"><span>What do you register players with today?</span><div class="chips">${PLATFORMS.map((p) => `<button type="button" class="chip" data-platform="${p}" aria-pressed="${l.platform === p}">${p}</button>`).join('')}</div></div>
    <label class="toggle"><input type="checkbox" name="wantsDemo" ${l.wantsDemo ? 'checked' : ''}>Book a 15-minute demo of the real build</label>
    <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <p class="err" id="lead-err" role="alert"></p>
    <div class="done-actions"><button type="button" class="btn ghost" id="lead-back">Back to my site</button><button type="submit" class="btn go" id="lead-send">Send my site</button></div>
    <p class="fine">We only use this to send your site and follow up about it.</p>
  </form></div>`;
  const form = $('#lead-form');
  if (mode === 'booth') setTimeout(() => form.name.focus(), 80);
  form.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-platform]');
    if (!chip) return;
    flow.setLead({ platform: chip.dataset.platform });
    form.querySelectorAll('[data-platform]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  });
  $('#lead-back').addEventListener('click', () => flow.back());
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    flow.setLead({ name: form.name.value.trim(), email: form.email.value.trim(), club: form.club.value.trim(), wantsDemo: form.wantsDemo.checked, website: form.website.value });
    const v = hooks.validate(flow.lead);
    if (!v.ok) { $('#lead-err').textContent = Object.values(v.errors)[0]; return; }
    const btn = $('#lead-send');
    btn.disabled = true; btn.textContent = 'Sending';
    const result = await hooks.submit(flow.lead, flow.design, mode);
    app.dataset.saved = result;
    flow.next();
  });
}

function showDone() {
  const d = flow.design;
  const url = hooks.shareUrl(d);
  const sheet = $('#sheet');
  sheet.hidden = false;
  const queued = app.dataset.saved === 'queued';
  const qr = hooks.qr(url);
  sheet.innerHTML = `<div class="sheet-card">
    <span class="status">${queued ? 'Saved on this device. It sends as soon as we have signal.' : 'Sent to the Design Shop team'}</span>
    <h2>It's yours.</h2>
    ${mode === 'booth'
      ? `<p class="sub">Scan to open ${esc(d.name)}'s site on your phone.</p>${qr ? `<div class="done-qr">${qr}</div>` : ''}`
      : `<p class="sub">Save the link and share it with your board.</p><div class="done-actions" style="margin-bottom:20px"><a class="btn go" href="${esc(url)}" style="display:inline-grid;place-items:center;text-decoration:none">Open my site</a><button type="button" class="btn ghost" id="copy">Copy link</button></div>`}
    <p class="sub">Our Design Shop team will reach out to walk you through launching it.</p>
    <div class="done-actions"><button type="button" class="btn ghost" id="again">${mode === 'booth' ? 'Build another' : 'Start over'}</button></div>
  </div>`;
  $('#again').addEventListener('click', () => flow.reset());
  const copy = $('#copy');
  if (copy) copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(url); copy.textContent = 'Copied'; } catch { copy.textContent = url; } });
}

function hideSheet() { const s = $('#sheet'); s.hidden = true; s.innerHTML = ''; }

/* ---------------- main update ---------------- */
function update() {
  const step = flow.step;
  const d = flow.design;
  app.dataset.step = step;
  const changed = step !== lastStep;

  if (step === 'attract') { if (changed) { hideReveal(); hideSheet(); startAttract(); } }
  else if (changed) clearInterval(attractTimer);

  if (BUILD.includes(step)) {
    if (changed) { hideReveal(); hideSheet(); renderPanel(step); } else syncPanel(step);
    preview.render(d, { device, zone: CAMERA[step].zone });
    $('#url').textContent = `${slug(d.name)}.com`;
    const next = $('#next');
    next.textContent = NEXT_LABEL[step];
    next.disabled = step === 'name' && !d.name.trim();
  }
  if (step === 'reveal' && changed) { hideSheet(); showReveal(); }
  if (step === 'lead' && changed) { if ($('#reveal').hidden) showReveal(); showLead(); }
  if (step === 'done' && changed) showDone();
  lastStep = step;
}

/* ---------------- events ---------------- */
$('#attract').addEventListener('click', () => { if (flow.step === 'attract') flow.next(); });
$('#next').addEventListener('click', () => flow.next());
$('#back').addEventListener('click', () => flow.back());
$('#edit').addEventListener('click', () => flow.go('style'));
$('#send').addEventListener('click', () => flow.next());
document.querySelectorAll('[data-device]').forEach((b) => b.addEventListener('click', () => {
  device = b.dataset.device;
  document.querySelectorAll('[data-device]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  preview.render(flow.design, { device });
}));
document.querySelectorAll('[data-device]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.device === device)));

$('#panel').addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.style) flow.set({ style: t.dataset.style });
  if (t.dataset.pal) { const p = PALETTES.find((x) => x.id === t.dataset.pal); flow.set({ primary: p.primary, secondary: p.secondary }); }
  if ('logoPick' in t.dataset) { $('#f-logo').click(); return; }
  if (t.dataset.ctab) { crestTab = t.dataset.ctab; renderCrestBody(); return; }
  if (t.dataset.crest) flow.set({ crest: Number(t.dataset.crest) });
  if (t.dataset.sport) flow.set({ sport: t.dataset.sport });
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

hooks.idle(flow, mode);
hooks.flush();
update();
