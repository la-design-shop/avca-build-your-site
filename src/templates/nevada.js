import { ctx, wrap, heroName, ticker, ICON, slideshow, carousel, socials } from './common.js';

/** Showcase: bright, photo-first, multi-program club site with a tabbed crest nav and a deep footer. */
export function nevada(design) {
  const c = ctx(design);
  const s = c.sport;
  const tiles = s.programs.slice(0, 3).concat(s.more).slice(0, 7);
  const news = s.news.concat([`Coach spotlight: meet our ${c.sportLower} staff`, 'Volunteer of the season']).map((t, i) => `
    <article class="nv-card"><div class="hz nv-card-ph"><div class="ph" style="${c.bg(i + 2)}"></div></div><small><b>${['Tryouts', 'Teams', 'Registration', 'Spotlight', 'Community'][i]}</b> &nbsp;•&nbsp; This season</small><h4>${t}</h4></article>`);
  return wrap('nevada', c, `
<header class="nv-nav" data-zone="nav">
  <div class="nv-top">${socials('nv-soc')}<span><a>Account Login</a><a>Contact</a></span></div>
  <div class="nv-bar">
    <nav class="nv-links"><a>Programs</a><a>About</a><a>Resources</a></nav>
    <div class="nv-tab">${c.crest('sm')}<span class="nv-word">${c.name}</span></div>
    <nav class="nv-links right"><a>Calendar</a><a>Teams</a><a>News &amp; Updates</a></nav>
  </div>
</header>
<section class="nv-hero" data-zone="hero">
  ${slideshow(c, c.sport.heroes.nevada)}
  <div class="nv-hero-inner">
    ${c.est ? `<p class="nv-est" data-anim="fade">${c.est}</p>` : ''}
    ${heroName(c)}
    <p data-anim="rise">Year-round ${c.sportLower} for every age and every level, built around great coaching and a club that feels like family.</p>
    <div class="nv-btns" data-anim="rise"><a class="nv-btn">View Our Programs <i>${ICON.arrow}</i></a><a class="nv-btn">All Registrations <i>${ICON.info}</i></a></div>
    <span class="nv-down">${ICON.chevrons}</span>
  </div>
</section>
<section class="nv-sports" data-zone="programs">
  <span class="nv-mark" aria-hidden="true">${c.crest('')}</span>
  <div class="nv-head"><h2 data-anim="left">${c.sportLabel} for All</h2>${c.crest('md')}</div>
  <div class="nv-rule"><span data-anim="draw"></span><p data-anim="fade">From ${s.firstTime} to college showcase, ${c.name} has a place for every player. Find your program and register in minutes.</p></div>
  <div class="nv-grid">
    <div class="nv-tile intro" data-anim="zoom"><div class="ph" style="${c.bg(9)}"></div><h3>Current Programs</h3><p><b>Registration is open.</b> Spots fill fast, so lock yours in before tryouts.</p></div>
    ${tiles.map((pg, i) => `<div class="nv-tile hz" data-anim="zoom"><div class="ph" style="${c.bg(i + 1)}"></div><span>${pg}</span></div>`).join('')}
  </div>
</section>
<section class="nv-news">
  <div class="nv-news-head"><h3 data-anim="left">What's Happening</h3><a class="nv-btn sm">See All Updates <i>${ICON.news}</i></a></div>
  ${carousel(news, 3, 'nv-car')}
</section>
<section class="nv-tickband">${ticker(`${c.sportLabel} &nbsp;•&nbsp; #${c.first}Pride &nbsp;•&nbsp; `, 'nv-tick')}</section>
<section class="nv-about">
  <div class="nv-about-body">
    <div class="txt" data-anim="left"><h2>About ${c.name}</h2><p>We develop confident athletes and good teammates. Our coaches meet players where they are and help them reach the next level, on the ${s.surface} and off it.</p><p>Every family gets one point of contact, clear schedules and a club that answers the phone.</p><a class="nv-btn ol">Our Mission <i>${ICON.arrow}</i></a></div>
    <div class="nv-stripes" aria-hidden="true"></div>
    <div class="ph" data-anim="kenburns" style="${c.bg(1)}"></div>
  </div>
</section>
<section class="nv-hub">
  <div class="nv-hub-head"><h3 data-anim="left">Resource Hub</h3><i data-anim="draw"></i></div>
  <div class="nv-hub-cards">${[['Help & FAQs', 'Answers on registration, payments, uniforms and schedules.'], ['Join Our Team', 'Coaching and volunteer spots for the coming season.'], ['Contact Us', 'Reach the front office. We reply within one business day.']].map(([t, d], i) => `
    <article class="nv-hub-card" data-anim="rise"><div class="hz nv-hub-ph"><div class="ph" style="${c.bg(i + 5)}"></div></div><div class="nv-hub-body"><h4>${t.replace('&', '&amp;')}</h4><p>${d}</p><a>Learn More</a></div></article>`).join('')}</div>
</section>
<section class="nv-social">
  <h5 data-anim="fade">@${c.handle}</h5>
  <div class="nv-ig">${[3, 7, 0, 8].map((i) => `<div class="hz" data-anim="zoom"><div class="ph" style="${c.bg(i)}"></div></div>`).join('')}</div>
  <div class="nv-spon-head"><h5>${c.first} Sponsors</h5><i></i></div>
</section>
<section class="nv-spons" aria-label="Sponsors">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<span class="spon"><b>Logo</b><small>Sponsor ${n}</small></span>`).join('')}</section>
<footer class="nv-foot">
  <div class="nv-foot-logo">${c.crest('sm')}<span>${c.name}</span></div>
  <nav class="nv-foot-main"><a>Programs</a><a>Teams</a><a>Calendar</a><a>About</a></nav>
  <nav class="nv-foot-sub"><a>Registration</a><a>Tryouts</a><a>Coaches</a><a>${s.venue[0].toUpperCase()}${s.venue.slice(1)} status</a><a>Policies</a></nav>
  ${socials('nv-foot-soc')}
  <div class="nv-foot-bar"><span>Account Login &nbsp;|&nbsp; Contact &nbsp;|&nbsp; Terms &nbsp;|&nbsp; Privacy</span>${c.credit}</div>
</footer>`);
}
