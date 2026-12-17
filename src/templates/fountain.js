import { ctx, wrap, ICON, slideshow, carousel, socials, sponsor } from './common.js';

/**
 * Bold line + light line for the hero. A name that ends in its own descriptor is split there
 * ("Riverview" / "Volleyball Club"); otherwise the light line fills in what the name leaves out,
 * and never repeats "volleyball". `name` is already escaped.
 */
export function heroLines(name) {
  const m = /^(.+?)\s+((?:volleyball\s+)?(?:club|academy|association)|volleyball)$/i.exec(name);
  if (m) return [m[1], m[2]];
  if (/volleyball/i.test(name)) return [name, ''];
  if (/\b(club|academy|vbc|vc|association)\b/i.test(name)) return [name, 'Volleyball'];
  return [name, 'Volleyball Club'];
}

/** Classic: traditional club site with a centered crest, notched video band and a full sponsor + news footer run. */
export function fountain(design) {
  const c = ctx(design);
  const s = c.sport;
  const [lead, kind] = heroLines(c.name);
  const ages = ['Ages 12U-18U', 'Ages 8U-11U', 'Ages 6U-10U', 'All ages'];
  const card = (title, sub, i) => `<article class="fc-card" data-anim="rise"><div class="hz fc-ph"><div class="ph" style="${c.bg(i)}"></div></div><div class="fc-cap"><small>${sub}</small><h3>${title}</h3></div></article>`;
  const news = s.news.concat([`Meet our new ${c.sportLower} director`, 'Spring schedule is posted']).map((t, i) => `
    <article class="fc-news-card"><div class="hz fc-news-ph"><div class="ph" style="${c.bg(i + 4)}"></div></div><div class="fc-news-body"><h4>${t}</h4><small>${['Spotlight', 'Teams', 'Registration', 'Club news', 'Schedules'][i]} &nbsp;•&nbsp; ${c.name}</small></div><a class="fc-read">Read Article</a></article>`);
  return wrap('fountain', c, `
<header class="fc-nav" data-zone="nav">
  <div class="fc-util">${socials('fc-soc')}<a>Account Login</a></div>
  <nav><span class="fc-side"><a>Programs</a><a>Teams</a><a>Tryouts</a><a>Camps</a></span>${c.crest('md')}<span class="fc-side"><a>Calendar</a><a>About</a><a>News</a><a>Contact</a></span></nav>
</header>
<section class="fc-hero" data-zone="hero">
  ${slideshow(c, [1, 6, 4])}
  <div class="fc-copy">
    ${c.est ? `<p class="fc-est" data-anim="fade">${c.est}</p>` : ''}
    <h1 data-anim="rise"><b>${lead}</b>${kind ? `<span>${kind}</span>` : ''}</h1>
    <p data-anim="rise">Welcome to ${c.name} &nbsp;•&nbsp; Find your new ${c.sportLower} home</p>
    <div class="fc-btns" data-anim="rise"><a class="fc-btn c1">Registrations <i>${ICON.plus}</i></a><a class="fc-btn c2">Why ${c.first} <i>${ICON.plus}</i></a></div>
  </div>
</section>
<section class="fc-sec fc-progs" data-zone="programs">
  <div class="fc-head"><h2 data-anim="left">Our Programs</h2><span class="rule" data-anim="draw"></span>${c.crest('xs')}</div>
  <p class="fc-lead" data-anim="fade">Every level and every age, one club. Pick the program that fits your player and register in a few minutes.</p>
  <div class="fc-cards">${s.programs.map((pg, i) => card(pg, ages[i], i)).join('')}</div>
</section>
<section class="fc-band">
  ${slideshow(c, [0, 2, 7])}
  <div class="fc-band-crest" data-anim="zoom">${c.crest('xl')}</div>
  <span class="fc-band-tag">${c.name} highlights</span>
</section>
<section class="fc-sec fc-camps">
  <i class="fc-bar a" aria-hidden="true"></i><i class="fc-bar b" aria-hidden="true"></i><i class="fc-bar c" aria-hidden="true"></i>
  <div class="fc-head"><h2 data-anim="left">Camps &amp; Clinics</h2><span class="rule" data-anim="draw"></span></div>
  <p class="fc-lead" data-anim="fade">Sharpen skills between seasons with ${c.name} coaches. Small groups, real reps, every age.</p>
  <div class="fc-cards">${s.camps.map((pg, i) => card(pg, ['Off-season', 'Spring', 'June to August', 'Partner schools'][i], i + 4)).join('')}</div>
</section>
<section class="fc-sec fc-whosec">
  <i class="fc-bar d" aria-hidden="true"></i>
  <div class="fc-who">
    <div class="fc-who-ph">${slideshow(c, [5, 3, 8])}<span class="fc-who-dots"><b class="on"></b><b></b><b></b></span></div>
    <div class="fc-who-txt" data-anim="right">
      <small>About our club</small>
      <h2>Who we are</h2>
      <p>${c.name} is a competitive youth ${c.sportLower} club built on high-level coaching and a team-first culture. We develop the whole player, with teammates, coaches and parents working toward the same goal.</p>
      <a class="fc-btn c2 lg">About Our Club <i>${ICON.arrow}</i></a>
    </div>
  </div>
</section>
<section class="fc-sec fc-partners">
  <small class="fc-eyebrow" data-anim="fade">Partnerships &amp; affiliations</small>
  <h2 data-anim="rise">${c.name} Partners &amp; Sponsors</h2>
  <p data-anim="fade">The businesses and organizations that keep our fees low and our players on the ${c.sportLower === 'soccer' ? 'field' : 'court'}.</p>
  <div class="fc-label"><span>Partners &amp; sponsors</span><i data-anim="draw"></i></div>
  <div class="fc-logos">${[1, 2, 3, 4, 5].map((n) => `<div class="fc-logo" data-anim="rise">${sponsor(n)}<small>Partner</small></div>`).join('')}</div>
  <div class="fc-label"><span>Affiliate organizations</span><i data-anim="draw"></i></div>
  <div class="fc-logos">${[0, 1, 2, 0, 1].map((v, n) => `<div class="fc-logo aff" data-anim="rise">${c.crestAlt(v, 'xs')}<small>${['State Association', 'Regional League', 'Youth Alliance', 'Officials Board', 'Coaches Network'][n]}</small></div>`).join('')}</div>
</section>
<section class="fc-sec fc-news">
  <div class="fc-news-head"><h2 data-anim="left">${c.name} News</h2><a class="fc-btn c2 sm">See All Articles <i>${ICON.arrow}</i></a></div>
  ${carousel(news, 3, 'fc-car')}
</section>
<section class="fc-strip" aria-label="Photo strip">${[9, 2, 6, 1].map((i) => `<div class="hz"><div class="ph" style="${c.bg(i)}"></div></div>`).join('')}</section>
<footer class="fc-foot">
  <div class="fc-foot-top">${c.crest('sm')}<span class="fc-foot-name">${c.name}</span>${socials()}</div>
  <div class="fc-foot-grid">
    <div class="fc-cols">
      <div><h5>Club ${c.sportLower}</h5><a>Programs</a><a>Teams</a><a>Tryouts</a><a>Camps &amp; clinics</a><a>Calendar</a></div>
      <div><h5>Resources &amp; links</h5><a>Events</a><a>Structure &amp; pathway</a><a>Resource center</a><a>Contact us</a><a>Refund policy</a></div>
      <div><h5>Club</h5><a>About</a><a>Coaches</a><a>News</a><a>Sponsors</a><a>Careers</a></div>
      <div class="fc-connect"><h5>Connect with us</h5><p><b>Main:</b> info@${c.handle}.com</p><p><b>Registrar:</b> registrar@${c.handle}.com</p><p><b>Coaching:</b> coaches@${c.handle}.com</p></div>
    </div>
    <div class="fc-foot-spon"><h5>Partners &amp; sponsors</h5>${sponsor(1)}</div>
  </div>
  <div class="fc-foot-bar"><span>Member Login &nbsp;•&nbsp; Back to Top</span>${c.credit}</div>
</footer>`);
}
