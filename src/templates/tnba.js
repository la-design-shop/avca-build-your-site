import { ctx, wrap, ticker } from './common.js';

export function tnba(design) {
  const c = ctx(design);
  const progs = c.sport.programs;
  return wrap('tnba', c, `
<header class="tn-nav" data-zone="nav">${c.crest('sm')}<nav><a>Regions</a><a>Programs</a><a>Teams</a><a>Alumni</a><a>Store</a><a>About</a></nav></header>
<section class="tn-hero" data-zone="hero">
  <div class="bg" data-anim="kenburns" style="background-image:url(${c.p(0)})"></div>
  <div class="tn-copy">
    <h1 data-anim="rise"><span>Greatness isn't born.</span><b>It's earned.</b></h1>
    <p data-anim="rise">${c.name} provides year-round ${c.sportLabel.toLowerCase()} programming for teams, athletes and coaches${c.est ? `, ${c.est.replace(/^est\.?\s*/i, 'since ')}` : ''}.</p>
    <a class="tn-btn" data-anim="rise">Find a Program</a>
  </div>
</section>
${ticker(`${c.sportLabel} Performance &nbsp;•&nbsp; Youth Development &nbsp;•&nbsp; `, 'tn-tick')}
<section class="tn-we" data-zone="programs">
  <h2 data-anim="rise">We are ${c.name}.</h2>
  <p class="tn-serif">Select a program to see what's available this season.</p>
  <div class="tn-grid">${progs.map((pg, i) => `<div class="tn-tile${i === 1 ? ' hot' : ''}" data-anim="rise" style="background-image:url(${c.p(i)})">${c.crest('xs')}<span>${pg}</span></div>`).join('')}</div>
</section>
${ticker(`We positively impact communities through ${c.sportLabel.toLowerCase()} &nbsp;•&nbsp; `, 'tn-tick dark')}
<section class="tn-impact"><h2 data-anim="rise">We positively impact communities through ${c.sportLabel.toLowerCase()}.</h2><p class="tn-serif">This is ${c.name}.</p><a class="tn-btn ghost">Learn More</a></section>`);
}
