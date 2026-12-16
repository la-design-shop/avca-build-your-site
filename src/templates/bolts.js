import { ctx, wrap, ICON } from './common.js';

export function bolts(design) {
  const c = ctx(design);
  return wrap('bolts', c, `
<section class="bt-hero" data-zone="hero">
  <div class="bt-card">
    <div class="bg" data-anim="kenburns" style="background-image:url(${c.p(0)})"></div>
    <header class="bt-nav" data-zone="nav">${c.crest('sm')}<span class="bt-word">${c.name}</span><span class="bt-sp"></span><a>Manage Account</a><a class="bt-menu">Menu ${ICON.menu}</a></header>
    <div class="bt-copy">
      ${c.est ? `<p class="bt-est" data-anim="rise">${c.est}</p>` : ''}
      <h1 data-anim="rise">${c.name}</h1>
      <p class="bt-sub" data-anim="rise">The region's premier youth ${c.sportLabel.toLowerCase()} club</p>
      <div class="bt-btns" data-anim="rise"><a class="sk c2">Who We Are ${ICON.plus}</a><a class="sk c1">Join the Club ${ICON.plus}</a><a class="sk dk">Donate ${ICON.plus}</a></div>
    </div>
  </div>
</section>
<section class="bt-mission" data-zone="programs">
  <h2 data-anim="rise">Developing the next generation of ${c.sportLabel.toLowerCase()} players</h2>
  <p data-anim="rise">${c.name} gives players a clear pathway, from first-year teams to college recruiting, with coaches who care about the person as much as the player.</p>
  <div class="bt-div"><i></i>${c.crest('xs')}<i></i></div>
  <div class="bt-stats">
    ${[[c.years, '', 'Years of Operation'], [1200, '+', 'Active Players'], [45, '', 'College Commits']].map(([n, s, l], i) => `
    <div class="bt-stat" data-anim="rise"><div class="ph" style="background-image:url(${c.p(i + 1)})"></div><b data-anim="count" data-to="${n}" data-suffix="${s}">${n.toLocaleString('en-US')}${s}</b><i></i><span>${l}</span></div>`).join('')}
  </div>
</section>`);
}
