import { ctx, wrap, ICON } from './common.js';

export function fountain(design) {
  const c = ctx(design);
  const progs = c.sport.programs;
  const kind = /\b(club|academy|vbc|fc|sc|association)\b/i.test(design.name || '') ? c.sportLabel : `${c.sportLabel} Club`;
  return wrap('fountain', c, `
<header class="fc-nav" data-zone="nav">
  <div class="fc-util"><a>Account Login</a></div>
  <nav><a>Nav Link</a><a>Programs</a><a>Teams</a>${c.crest('md')}<a>Camps</a><a>About</a><a>Contact</a></nav>
</header>
<section class="fc-hero" data-zone="hero">
  <div class="bg" data-anim="kenburns" style="background-image:url(${c.p(1)})"></div>
  <div class="fc-copy">
    ${c.est ? `<p class="fc-est" data-anim="rise">${c.est}</p>` : ''}
    <h1 data-anim="rise"><b>${c.name}</b><span>${kind}</span></h1>
    <p data-anim="rise">Welcome to ${c.name} &nbsp;•&nbsp; Find your new ${c.sportLabel.toLowerCase()} home</p>
    <div class="fc-btns" data-anim="rise"><a class="ol">Registrations ${ICON.plus}</a><a class="so">Why Join Us ${ICON.plus}</a></div>
  </div>
</section>
<section class="fc-progs" data-zone="programs">
  <div class="fc-head" data-anim="rise"><h2>Our Programs</h2><span class="rule"></span>${c.crest('xs')}</div>
  <p class="fc-lead">Every level, every age, one club. Find the right fit for your player.</p>
  <div class="fc-cards">
    ${progs.map((pg, i) => `<article data-anim="rise"><div class="ph" style="background-image:url(${c.p(i)})"></div><small>Ages ${['U10-U12', 'U13-U15', 'U16-U18', 'All Ages'][i]}</small><h3>${pg}</h3></article>`).join('')}
  </div>
</section>
<section class="fc-band">
  <div class="bg" data-anim="kenburns" style="background-image:url(${c.p(0)})"></div>
  <div class="fc-band-crest" data-anim="rise">${c.crest('xl')}</div>
  <span class="fc-band-tag">Sizzle video or slideshow</span>
</section>
<section class="fc-camps"><h2 data-anim="rise">Camps &amp; Clinics</h2><p>Build skills in the off-season with ${c.name} coaches.</p></section>`);
}
