import { ctx, wrap, ICON, ticker, carousel, socials, REGIONS, credit } from './common.js';

// Abstract region map: seven neighbouring shapes, no real geography.
const MAP = [
  'M40 150 L150 110 L190 190 L120 260 L30 230 Z', 'M150 110 L280 80 L320 170 L190 190 Z', 'M280 80 L420 60 L450 160 L320 170 Z',
  'M420 60 L560 40 L600 120 L540 190 L450 160 Z', 'M190 190 L320 170 L340 280 L220 310 L120 260 Z', 'M320 170 L450 160 L540 190 L520 300 L340 280 Z',
  'M540 190 L600 120 L680 170 L700 260 L620 330 L520 300 Z',
];
const PINS = [[110, 190], [240, 140], [370, 120], [520, 110], [250, 250], [430, 230], [610, 240]];

/** Elite: dark and bold, big numbers, alumni carousels, a region picker and a social wall. */
export function bolts(design) {
  const c = ctx(design);
  const stats = [[c.years, '', 'Years of operation'], [1200, '+', 'Active players'], [45, '', 'College commits'], [18, '', 'National qualifiers in 5 years'], [32, '', 'Current college athletes'], [9, '', 'Alumni playing professionally']];
  const alumni = ['Jordan Reyes', 'Avery Brooks', 'Maya Chen', 'Sofia Alvarez', 'Kendall Price', 'Tessa Morgan'].map((n, i) => `
    <div class="bt-al"><div class="hz bt-al-ph"><div class="ph" style="${c.bg(i + 3)}"></div></div><div class="bt-al-cap">${c.crestAlt(i % 3, 'xs')}<span><b>${n}</b><small>${['D1 commit', 'Pro, overseas', 'National team camp', 'D1 commit', 'D2 commit', 'Beach pro tour'][i]}</small></span></div></div>`);
  const commits = ['Riley Adams', 'Casey Nguyen', 'Harper Lewis', 'Quinn Patel', 'Emery Scott', 'Rowan Diaz'].map((n, i) => `
    <div class="bt-cm">${c.crestAlt((i + 1) % 3, 'xs')}<span><b>${n}</b><small>Class of ${2026 + (i % 3)} &nbsp;|&nbsp; ${['D1', 'D2', 'D1', 'NAIA', 'D3', 'D1'][i]}</small></span></div>`);
  return wrap('bolts', c, `
<section class="bt-hero" data-zone="hero">
  <div class="bt-card">
    <div class="bg" data-anim="kenburns" style="${c.bg(0)}"></div>
    <span class="bt-ghost" aria-hidden="true">${c.name}</span>
    <header class="bt-nav" data-zone="nav">${c.crest('sm')}<span class="bt-word">${c.name}</span><span class="bt-sp"></span><a>English</a><a>Manage Account</a><a class="bt-menu">Menu ${ICON.menu}</a></header>
    <div class="bt-copy">
      ${c.est ? `<p class="bt-est" data-anim="fade">${c.est}</p>` : ''}
      <h1 data-anim="rise">${c.name}</h1>
      <p class="bt-sub" data-anim="rise">The region's premier youth ${c.sportLower} club</p>
      <div class="bt-btns" data-anim="rise"><a class="sk c2">Who We Are ${ICON.plus}</a><a class="sk c1">Join the Club ${ICON.plus}</a><a class="sk dk">Donate ${ICON.plus}</a></div>
    </div>
    <span class="bt-pause" aria-hidden="true">${ICON.pause}</span>
    <span class="bt-scroll" aria-hidden="true"></span>
  </div>
</section>
<section class="bt-mission" data-zone="programs">
  <h2 data-anim="rise">Developing the next generation of ${c.sportLower} players</h2>
  <p data-anim="fade">${c.name} gives players a clear pathway, from first-year teams to college recruiting, with coaches who care about the person as much as the player.</p>
  <div class="bt-div"><i data-anim="draw"></i>${c.crest('xs')}<i data-anim="draw"></i></div>
</section>
<section class="bt-numbers">
  <div class="bt-stats">
    ${stats.map(([n, s, l], i) => `
    <div class="bt-stat" data-anim="rise"><div class="hz bt-stat-ph"><div class="ph" style="${c.bg(i + 1)}"></div></div><b data-anim="count" data-to="${n}" data-suffix="${s}">${n.toLocaleString('en-US')}${s}</b><i></i><span>${l}</span></div>`).join('')}
  </div>
</section>
<section class="bt-alumni">
  <div class="bt-alumni-head"><h2 data-anim="left">Alumni legacy</h2><p data-anim="fade">${c.name} players have gone on to college programs, national team camps and professional contracts. Some now coach the next group coming up.</p></div>
  <small class="bt-lbl">College &amp; pro</small>
  <div class="bt-arrows">${carousel(alumni, 4, 'bt-car', false)}<span class="bt-ar l">${ICON.left}</span><span class="bt-ar r">${ICON.right}</span></div>
  <small class="bt-lbl">Commitment tracker</small>
  <div class="bt-arrows">${carousel(commits, 4, 'bt-car cm', false)}<span class="bt-ar l">${ICON.left}</span><span class="bt-ar r">${ICON.right}</span></div>
</section>
<section class="bt-legacy">
  <h2 data-anim="rise">The longest serving club in the region</h2>
  <p data-anim="fade">For ${c.years} years ${c.name} has been a cornerstone of youth ${c.sportLower} and community. Generations of players have come through our gyms, and many of their kids play here now.</p>
  <div class="bt-line"><i data-anim="draw"></i><b></b></div>
</section>
<section class="bt-regions">
  <h3 data-anim="fade">Select your region below</h3>
  <div class="bt-reg-grid">
    <div class="bt-reg-card" data-anim="left">
      <div class="hz bt-reg-ph"><div class="ph" style="${c.bg(6)}"></div></div>
      <h4>${REGIONS[0]}</h4>
      <p>Headquartered at the club's main gym, the ${REGIONS[0]} region runs teams from 10U to 18U with a full-time coaching staff.</p>
      <h5>Training locations</h5>
      <ul><li>Main gym, ${c.name}</li><li>North fieldhouse</li></ul>
      <a class="bt-view">View Programs</a>
    </div>
    <div class="bt-map" data-anim="fade">
      <svg viewBox="0 0 720 360" aria-hidden="true">${MAP.map((d, i) => `<path d="${d}" style="fill:color-mix(in srgb, var(--c2) ${88 - i * 7}%, #0b1220)"/>`).join('')}${PINS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 0 ? 14 : 11}" class="${i === 0 ? 'on' : ''}"/>`).join('')}</svg>
      <div class="bt-reg-list">${REGIONS.slice(0, 7).map((r, i) => `<span class="${i === 0 ? 'on' : ''}">${r}</span>`).join('')}</div>
    </div>
  </div>
</section>
<section class="bt-shirt">${ticker('One shirt. One club. &nbsp;', 'bt-tick')}</section>
<section class="bt-social">
  <div class="bt-social-head"><h3 data-anim="left">Social wall</h3>${socials('bt-soc')}</div>
  <div class="bt-wall">${[2, 7, 9, 4, 8, 1, 10, 5].map((i) => `<div class="hz" data-anim="zoom"><div class="ph" style="${c.bg(i)}"></div></div>`).join('')}</div>
</section>
<footer class="bt-foot">
  <div class="bt-foot-top">${c.crest('md')}<div><b class="bt-hashtag">#OneShirtOneClub</b><p>${c.name} is a nonprofit youth ${c.sportLower} club serving players across the region.</p></div></div>
  <div class="bt-foot-cols">
    <div><h5>${c.first} regions</h5><ul class="bt-2col">${REGIONS.slice(0, 8).map((r) => `<li>${r}</li>`).join('')}</ul></div>
    <div><h5>Our club</h5><a>Boys programs</a><a>Girls programs</a><a>Camps &amp; development</a><a>Events / tournaments</a><a>Code of conduct</a></div>
    <div><h5>Community</h5><a>Events</a><a>News</a><a>Scholarships</a></div>
    <div class="bt-foot-spon">${[1, 2, 3, 4, 5, 6].map((n) => `<span class="spon"><b>Logo</b><small>Partner ${n}</small></span>`).join('')}</div>
  </div>
  <div class="bt-foot-bot"><div><h5>Connect</h5><p>info@${c.handle}.com</p></div><div><h5>Find us</h5><p>Main gym and front office</p></div><div><h5>Social</h5>${socials('bt-soc')}</div>${credit}</div>
</footer>`);
}
