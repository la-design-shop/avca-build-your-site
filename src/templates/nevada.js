import { ctx, wrap, ticker, ICON } from './common.js';

export function nevada(design) {
  const c = ctx(design);
  const progs = c.sport.programs;
  return wrap('nevada', c, `
<header class="nv-nav" data-zone="nav">
  <nav class="nv-links"><a>Programs</a><a>About</a><a>Resources</a></nav>
  <div class="nv-tab">${c.crest('sm')}<span class="nv-word">${c.name}</span></div>
  <nav class="nv-links right"><a>Calendar</a><a>Teams</a><a>News</a></nav>
</header>
<section class="nv-hero" data-zone="hero">
  <div class="bg" data-anim="kenburns" style="background-image:url(${c.p(0)})"></div>
  <div class="nv-hero-inner">
    ${c.est ? `<p class="nv-est" data-anim="rise">${c.est}</p>` : ''}
    <h1 data-anim="rise">${c.name}</h1>
    <p data-anim="rise">Year-round ${c.sportLabel.toLowerCase()} for every age and every level, built around great coaching and a club that feels like family.</p>
    <div class="nv-btns" data-anim="rise"><a class="nv-btn">View Our Programs <i>${ICON.arrow}</i></a><a class="nv-btn">All Registrations <i>${ICON.info}</i></a></div>
    <span class="nv-down">${ICON.chevrons}</span>
  </div>
</section>
<section class="nv-sports" data-zone="programs">
  <div class="nv-head" data-anim="rise"><h2>${c.sportLabel} for All</h2>${c.crest('xs')}</div>
  <div class="nv-rule"><span></span><p>From first serve to college showcase, ${c.name} has a place for every player.</p></div>
  <div class="nv-grid">
    <div class="nv-tile intro" data-anim="rise"><h3>Current Programs</h3><p>Registration is open now. Spots fill fast.</p></div>
    ${progs.slice(0, 3).map((pg, i) => `<div class="nv-tile" data-anim="rise" style="background-image:url(${c.p(i + 1)})"><span>${pg}</span></div>`).join('')}
  </div>
</section>
<section class="nv-news">
  <div class="nv-news-head"><h3>What's Happening</h3><a class="nv-btn sm">See All Updates <i>${ICON.arrow}</i></a></div>
  <div class="nv-cards">
    ${['Tryouts', 'Spotlight', 'Camps'].map((t, i) => `<article data-anim="rise"><div class="ph" style="background-image:url(${c.p(i + 2)})"></div><small>${t}</small><h4>${c.name} ${t} Announcement</h4></article>`).join('')}
  </div>
</section>
<section class="nv-about">
  ${ticker(`${c.sportLabel} &nbsp;•&nbsp; #${c.first}Pride &nbsp;•&nbsp; `, 'nv-tick')}
  <div class="nv-about-body">
    <div class="txt" data-anim="rise"><h2>About ${c.name}</h2><p>We develop confident athletes and good teammates. Our coaches meet players where they are and help them reach the next level, on the court and off it.</p><a class="nv-btn light">Our Mission <i>${ICON.arrow}</i></a></div>
    <div class="ph" data-anim="kenburns" style="background-image:url(${c.p(1)})"></div>
  </div>
</section>`);
}
