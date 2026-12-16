import { ctx, wrap, ICON } from './common.js';

export function tph(design) {
  const c = ctx(design);
  return wrap('tph', c, `
<div class="tp-util"><a>Nav Link</a><a>Nav Link</a><a>Nav Link</a></div>
<header class="tp-nav" data-zone="nav">${c.crest('sm')}<span class="tp-word">${c.name}</span><nav><a>Find Your Team</a><a>Programs</a><a>Training</a><a>Recruiting</a><a>About</a></nav><a class="tp-apply">Apply Today</a></header>
<section class="tp-hero" data-zone="hero">
  <div class="bg" data-anim="kenburns" style="background-image:url(${c.p(2)})"></div>
  <div class="tp-copy">
    <p class="tp-kicker" data-anim="rise">${c.name}${c.est ? ` &nbsp;/&nbsp; ${c.est}` : ''}</p>
    <h1 data-anim="rise">What will your impact be?</h1>
    <p data-anim="rise">${c.name} exists to develop the whole athlete: skills, confidence and character, on the court and in the classroom.</p>
    <div class="tp-btns" data-anim="rise"><a class="w">Find Your Team <i>${ICON.arrow}</i></a><a class="c">Register Today <i>${ICON.arrow}</i></a></div>
  </div>
</section>
<section class="tp-split" data-zone="programs">
  <div class="tp-split-txt" data-anim="rise"><h2>Built for athletes who want more</h2><p>A ${c.sportLabel.toLowerCase()} program designed for players who are ready to train with purpose and compete at the highest level they can reach.</p><div class="tp-btns"><a class="g">Training <i>${ICON.arrow}</i></a><a class="c">Competing <i>${ICON.arrow}</i></a></div></div>
  <div class="tp-panel a" data-anim="slide" style="background-image:url(${c.p(0)})"><span>Training</span></div>
  <div class="tp-panel b" data-anim="slide" style="background-image:url(${c.p(3)})"><span>Competing</span></div>
</section>
<section class="tp-stats">
  <h2 data-anim="rise">Player success numbers</h2>
  <div class="tp-nums">${[[150, '+', 'Players Trained'], [80, '+', 'College Commits'], [c.years, '', 'Seasons Strong'], [25, '+', 'Teams']].map(([n, s, l]) => `<div data-anim="rise"><b data-anim="count" data-to="${n}" data-suffix="${s}">${n.toLocaleString('en-US')}${s}</b><span>${l}</span></div>`).join('')}</div>
</section>`);
}
