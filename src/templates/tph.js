import { ctx, wrap, ICON, slideshow, carousel, socials, sponsor } from './common.js';

/** Academy: wide type, mission up front, angled panels, numbers over photos and a closing call to action. */
export function tph(design) {
  const c = ctx(design);
  const btn = (label, cls) => `<a class="tp-b ${cls}">${label}<i>${ICON.arrow}</i></a>`;
  const stat = (n, suf, label, i, dec = 0) => `<div class="tp-stat" data-anim="fade"><div class="ph" style="${c.bg(i)}"></div><b data-anim="count" data-to="${n}" data-suffix="${suf}" data-dec="${dec}">${dec ? n.toFixed(dec) : n.toLocaleString('en-US')}${suf}</b><span>${label}</span></div>`;
  const voices = [5, 0, 6, 3, 8, 2, 9].map((i, k) => `<div class="tp-voice${k === 2 ? ' big' : ''}"><div class="ph" style="${c.bg(i)}"></div><span class="tp-play">${ICON.play}</span></div>`);
  return wrap('tph', c, `
<div class="tp-util"><a>Parents</a><a>Alumni</a><a>Shop</a><a>Contact</a></div>
<header class="tp-nav" data-zone="nav">${c.crest('sm')}<span class="tp-word">${c.name}</span><nav><a>Find Your Team</a><a>Programs</a><a>Training</a><a>Recruiting</a><a>About</a></nav><a class="tp-apply">Apply Today</a></header>
<section class="tp-hero" data-zone="hero">
  ${slideshow(c, [2, 6, 7])}
  <div class="tp-copy">
    <p class="tp-kicker" data-anim="fade">${c.name}${c.est ? ` &nbsp;/&nbsp; ${c.est}` : ''}</p>
    <h1 data-anim="rise">What will your impact be?</h1>
    <p data-anim="rise">${c.name} exists to develop the whole athlete: skills, confidence and character, on the ${c.sport.surface} and in the classroom.</p>
    <div class="tp-btns" data-anim="rise">${btn('Find Your Team', 'w')}${btn('Register Today', 'c')}</div>
  </div>
</section>
<section class="tp-split" data-zone="programs">
  <div class="tp-split-txt" data-anim="left"><h2>Built for athletes who want more</h2><p>A ${c.sportLower} program designed for players who are ready to train with purpose and compete at the highest level they can reach. Coaches set the plan; players own the work.</p><div class="tp-btns">${btn('Training', 'g')}${btn('Competing', 'c')}</div></div>
  <div class="tp-panel a hz" data-anim="right"><div class="ph" style="${c.bg(0)}"></div><span>Training</span></div>
  <div class="tp-panel b hz" data-anim="right"><div class="ph" style="${c.bg(3)}"></div><span>Competing</span></div>
</section>
<section class="tp-progs">
  <div class="tp-progs-head" data-anim="left"><small>Programs</small><h2>Find your program</h2></div>
  <div class="tp-progs-row">${c.sport.programs.map((pg, i) => `<a class="tp-prog hz" data-anim="rise"><div class="ph" style="${c.bg(i + 1)}"></div><span>${pg}</span><i>${ICON.arrow}</i></a>`).join('')}</div>
</section>
<section class="tp-locs">
  <div class="tp-locs-card">
    <div class="tp-locs-ph">${slideshow(c, [5, 9, 4])}<span class="tp-dots"><b class="on"></b><b></b><b></b><b></b></span></div>
    <div class="tp-locs-txt" data-anim="right">${c.crest('xs')}<h2>6 training sites across the region</h2><p>${c.name} runs practices and clinics close to home, so families spend less time in the car and players get more reps.</p>${btn('Find Your Site', 'w')}</div>
  </div>
</section>
<section class="tp-impact">
  <div class="tp-imp-top">
    <div class="tp-imp-txt" data-anim="left"><small>Our impact</small><h2>Player success numbers</h2><p>What a season with ${c.name} adds up to, on the ${c.sport.surface} and in the classroom.</p></div>
    ${stat(3.6, '', 'Average GPA', 5, 1)}${stat(88, '%', 'On the honor roll', 1)}
  </div>
  <div class="tp-imp-row">${stat(150, '+', 'Players trained', 7)}${stat(80, '+', 'College commits', 2)}${stat(c.years, '', 'Seasons strong', 4)}${stat(25, '+', 'Teams', 9)}</div>
</section>
<section class="tp-voices">
  <div class="tp-voices-head"><div data-anim="left"><small>Our impact</small><h2><b>${c.first} in their</b><span>own words</span></h2></div><p data-anim="fade">Players and parents on what changed after a season with us: the coaching, the friendships and the confidence they carry into everything else.</p></div>
  ${carousel(voices, 5, 'tp-car', false)}
</section>
<section class="tp-stories">
  <div class="tp-stories-head"><div data-anim="left"><small>News &amp; stories</small><h2>At the ${c.sport.venue}</h2></div><p data-anim="fade">Recaps, commitments and the people behind ${c.name}.</p></div>
  ${c.sport.news.map((t, i) => `<article class="tp-story${i === 0 ? ' hot' : ''}" data-anim="rise"><div class="hz"><div class="ph" style="${c.bg(i + 6)}"></div></div><h3>${t}</h3><p>${['Dates, locations and what to bring. Every age group, every level.', `The run, the ${c.sport.contest} that decided it and what comes next for the group.`, 'How to sign up, which sessions fit which ages and when spots close.'][i]}</p></article>`).join('')}
</section>
<section class="tp-cta">
  ${slideshow(c, [7, 0])}
  <div class="tp-cta-in">${c.crest('sm')}<h2 data-anim="rise">Start your journey.</h2><p data-anim="fade">${c.name} exists to develop the whole athlete, in and beyond the game.</p><div class="tp-btns" data-anim="rise">${btn('Find Your Team', 'w')}${btn('Apply Today', 'c')}</div></div>
</section>
<footer class="tp-foot">
  <div class="tp-foot-in">
    <div class="tp-foot-main">
      <div class="tp-foot-top"><span class="tp-foot-id">${c.crest('sm')}<b>${c.name}</b></span><span class="tp-hash">#Train${c.first}</span></div>
      <div class="tp-foot-cols">
        <div><h5>Programs</h5><a>Club teams</a><a>Camps &amp; clinics</a><a>Private training</a><a>Tournaments</a><a>Recruiting</a></div>
        <div><h5>Inside ${c.first}</h5><a>About</a><a>Coaches</a><a>Careers</a><a>FAQs</a><a>Policies</a></div>
      </div>
      <div class="tp-foot-cols">
        <div><h5>Get help</h5><p><b>General questions:</b> info@${c.handle}.com</p>${socials('tp-soc')}</div>
        <div><h5>Find us</h5><p>Main ${c.sport.venue} and front office</p><div class="tp-map" aria-hidden="true">${ICON.pin}</div></div>
      </div>
    </div>
    <div class="tp-foot-spon"><h5>Partners &amp; sponsors</h5><div>${[1, 2, 3, 4, 5, 6].map(sponsor).join('')}</div></div>
  </div>
  <div class="tp-foot-bar"><span>Member Login &nbsp;•&nbsp; Contact &nbsp;•&nbsp; Back to Top</span>${c.credit}</div>
</footer>`);
}
