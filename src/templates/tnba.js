import { ctx, wrap, heroName, ticker, slideshow, socials, REGIONS } from './common.js';

/** Editorial: black-and-white, magazine layout, tilted tickers, photo collage and a social wall. */
export function tnba(design) {
  const c = ctx(design);
  const s = c.sport;
  // Letters in the longest word of the name: the headlines scale to it, so one long word never runs off a phone.
  const longest = Math.max(8, ...String(design.name || '').split(/\s+/).map((x) => x.length));
  const six = s.programs.slice(0, 3).concat(['Leagues', 'Teams', 'Tournaments']).slice(0, 6);
  const sinceYear = c.year || '2005';
  const posts = [['Champions', 'gold'], ['Schedule', 'red'], ['Tryouts', 'ink'], ['Teams', 'blue'], ['Events', 'red'], ['Committed', 'violet']];
  return wrap('tnba', c, `
<header class="tn-nav" data-zone="nav">${c.crest('sm')}<nav><a>Regions</a><a>Programs</a><a>Teams</a><a>Alumni</a><a>Store</a><a>About</a></nav><span class="tn-sp"></span>${socials('tn-soc')}</header>
<section class="tn-hero" data-zone="hero" style="--w:${longest}">
  ${slideshow(c, c.sport.heroes.tnba)}
  <div class="tn-copy">
    ${heroName(c)}
    <p data-anim="rise">Year-round ${c.sportLower} programming for teams, athletes and coaches${c.year ? `, since ${c.year}` : ''}.</p>
    <a class="tn-btn" data-anim="rise">Find a Program<i></i></a>
  </div>
</section>
<section class="tn-band">${ticker(`${c.sportLabel} Performance &nbsp;•&nbsp; Youth Development &nbsp;•&nbsp; `, 'tn-tick')}</section>
<section class="tn-we" data-zone="programs">
  <span class="tn-ghost" aria-hidden="true">Locations</span>
  <h2 data-anim="rise" style="--w:${longest + 1}">We are ${c.name}.</h2>
  <p class="tn-sans" data-anim="fade">${c.name} knows how much the right coaching matters to young ${c.sportLower} players. Every program is built around getting players better and keeping the game fun.</p>
  <div class="tn-sel" data-anim="fade"><span>Select a location to see available programs</span><i data-anim="draw"></i></div>
  <div class="tn-locs">${REGIONS.slice(0, 12).map((r, i) => `<div class="tn-loc${i === 2 ? ' hot' : ''}" data-anim="zoom"><div class="ph" style="${c.bg(i + 3)}"></div>${c.crestAlt(i % 3, 'xs')}<span>${r}</span></div>`).join('')}</div>
</section>
<section class="tn-band">${ticker(`${c.sportLabel} Performance &nbsp;•&nbsp; Youth Development &nbsp;•&nbsp; `, 'tn-tick light')}</section>
<section class="tn-impact">
  <div class="tn-impact-head">
    <h2 data-anim="rise">We <em>positively</em> impact communities through <em>${c.sportLower}.</em></h2>
    <p class="tn-serif" data-anim="fade">This is ${c.name}.</p>
    <a class="tn-btn ghost" data-anim="fade">Learn More<i></i></a>
  </div>
  <div class="tn-collage">
    <div class="tn-cl a hz"><div class="ph" style="${c.bg(5)}"></div></div>
    <div class="tn-cl txt" data-anim="fade"><p><b>${c.name}</b> builds players the right way: skill work every week, honest feedback from coaches, and teammates who push each other. It shows up on game day.</p></div>
    <div class="tn-cl b hz"><div class="ph" style="${c.bg(9)}"></div></div>
    <div class="tn-cl c hz"><div class="ph" style="${c.bg(1)}"></div></div>
    <div class="tn-cl d hz"><div class="ph" style="${c.bg(4)}"></div><span class="tn-est">Est.<br>${sinceYear}</span></div>
    <div class="tn-cl e"><div class="tn-vt"><div data-anim="vticker">${`<span>#ThisIs${c.first} &nbsp;•&nbsp; </span>`.repeat(8)}</div></div></div>
    <div class="tn-cl f hz"><div class="ph" style="${c.bg(7)}"></div></div>
    <div class="tn-cl g hz"><div class="ph" style="${c.bg(2)}"></div></div>
  </div>
</section>
<section class="tn-camps">
  <span class="tn-ghost" aria-hidden="true">Camps &amp; Programs</span>
  <h2 data-anim="rise">Camps &amp; Programs</h2>
  <p class="tn-sans" data-anim="fade"><b>${c.name}</b> runs programs for every stage, from first-time players to athletes chasing a college roster spot.</p>
  <div class="tn-camp-grid">${six.map((t, i) => `<a class="tn-camp hz" data-anim="rise"><div class="ph" style="${c.bg(i + 1)}"></div><span>${t}</span></a>`).join('')}</div>
</section>
<section class="tn-feat">
  <div class="tn-ft big hz"><div class="ph" style="${c.bg(5)}"></div><div class="tn-ft-in">${c.crestAlt(1, 'xs')}<h3>Digital Training</h3><p>Drills and film from your coaches, on your phone, between practices.</p></div>${ticker('Training offer &nbsp;•&nbsp; Digital training &nbsp;•&nbsp; ', 'tn-ft-tick')}</div>
  <div class="tn-ft hz"><div class="ph" style="${c.bg(8)}"></div><div class="tn-ft-in"><h3>Foundation</h3><p>Making a difference in our communities</p></div></div>
  <div class="tn-ft hz"><div class="ph" style="${c.bg(12)}"></div><div class="tn-ft-in"><h3>Club Store</h3><p>Shop gear, get in the game</p></div></div>
</section>
<section class="tn-social">
  <div class="tn-social-txt" data-anim="left"><small>Social Wall</small><h2>Follow our journey</h2><p>Game days, commitments and behind-the-scenes from ${c.name}. Tag us @${c.handle}.</p></div>
  <div class="tn-posts">${posts.map(([t, tone], i) => `<div class="tn-post ${tone}" data-anim="zoom"><div class="ph" style="${c.bg(i + 6)}"></div><b>${t}</b></div>`).join('')}</div>
</section>
<footer class="tn-foot">
  <div class="tn-foot-crest">${c.crest('md')}<span>${c.name}</span></div>
  <div class="tn-foot-cols">
    <div><h5>Locations</h5><ul class="tn-dots">${REGIONS.slice(0, 8).map((r) => `<li>${r}</li>`).join('')}</ul></div>
    <div><h5>${c.first} links</h5><a>Programs</a><a>Teams</a><a>Calendar</a><a>Alumni</a></div>
    <div><h5>Partners</h5><span class="spon"><b>Sponsor</b><small>Logo</small></span></div>
    <div><h5>Connect</h5><p><b>Mailing address:</b> ${c.name}, P.O. Box 1000</p><p><b>Email:</b> info@${c.handle}.com</p></div>
  </div>
  <div class="tn-foot-bar"><span>FAQ &nbsp;•&nbsp; Refunds &nbsp;•&nbsp; Privacy &nbsp;•&nbsp; Contact &nbsp;•&nbsp; Careers</span>${socials()}</div>
  <div class="tn-foot-legal"><span>&copy; ${c.name}</span>${c.credit}</div>
</footer>`);
}
