import { ctx, wrap, ICON, carousel, slideshow, socials, REGIONS } from './common.js';

// Sample schools for the commit cards: invented names, a monogram tile each.
const SCHOOLS = [
  ['Northern State', 'D1', 'N', '#1d3f8f'], ['Lakeview University', 'D1', 'L', '#7a1f2b'], ['Capital College', 'D3', 'C', '#0f6b3a'],
  ['Bayside University', 'D1', 'B', '#c2581b'], ['Granite Tech', 'D2', 'G', '#4a4f57'], ['Ridgeway College', 'D1', 'R', '#5a2d82'],
  ['Westfield State', 'D2', 'W', '#1d3f8f'], ['Prairie University', 'D1', 'P', '#7a1f2b'],
];
const PROS = [['Atlantic FC', 'Pro'], ['Metro United', 'Pro'], ['National Team', 'U20 camp'], ['Harbor SC', 'Coach']];
const PLAYERS = ['Riley Adams', 'Casey Nguyen', 'Harper Lewis', 'Quinn Patel', 'Emery Scott', 'Rowan Diaz', 'Jordan Reyes', 'Avery Brooks', 'Maya Chen', 'Sofia Alvarez', 'Kendall Price', 'Tessa Morgan'];

const split = (full) => {
  const [first, ...rest] = full.split(' ');
  return `<b>${first}</b> ${rest.join(' ')}`;
};

const commit = (i, [school, level, mono, color], pro = false) => `
      <div class="ok-commit${pro ? ' pro' : ''}" data-anim="rise"><span class="ok-mono" style="color:${color}">${mono}</span><span class="ok-who"><span class="ok-pn">${split(PLAYERS[i])}</span><small>${school} <em>${level}</em></small></span></div>`;

/** Elite: built from the Oakwood design. Floating nav, program tabs, mission gallery, commits, stories, store tiles, social wall. */
export function bolts(design) {
  const c = ctx(design);
  const year = new Date().getFullYear();
  const progs = [
    ['Ages 3 to 7', c.sport.programs[2]], ['Ages 8 to 12', c.sport.programs[0]], ['High school', c.sport.programs[1]], ['All ages', c.sport.programs[3]],
  ];
  const tags = ['Spotlight', 'Club news', 'General', 'Spotlight', 'Club news', 'General'];
  const stories = [...c.sport.news, ...c.sport.news].map((t, i) => `
    <article class="ok-story"><div class="hz ok-story-ph"><div class="ph" style="${c.bg(i + 2)}"></div></div><div class="ok-story-body"><p class="ok-meta"><b>${tags[i]}</b><span>${['Feb 12', 'Feb 9', 'Feb 3', 'Jan 28', 'Jan 21', 'Jan 14'][i]}, ${year}</span></p><h4>${t}</h4></div></article>`);
  return wrap('bolts', c, `
<section class="ok-hero" data-zone="hero">
  ${slideshow(c, [0, 3, 6], 'ok-bg')}
  <header class="ok-head">
    <div class="ok-nav" data-zone="nav">${c.crest('sm')}<nav><a>Regions</a><a>Boys</a><a>Girls</a><a>Camps &amp; clinics</a><a>Our club</a><a>Events</a><a>Community</a></nav><span class="ok-sp"></span><a class="ok-join">Join ${c.first}</a><a class="ok-login">${ICON.arrow} Login</a><a class="ok-burger" aria-label="Menu">${ICON.menu}</a></div>
    <p class="ok-announce">Tryouts for next season open soon. Register to get the dates first.</p>
  </header>
  <div class="ok-copy">
    ${c.est ? `<p class="ok-est" data-anim="fade">${c.est}</p>` : ''}
    <h1 data-anim="rise"><span class="lt">Play for</span> <span class="hv">${c.name}</span></h1>
    <p class="ok-tag" data-anim="fade"><b>Tradition of development.</b> Commitment to excellence.</p>
  </div>
  <div class="ok-btns" data-anim="rise"><a class="ok-bx c1">Who we are<i>${ICON.plus}</i></a><a class="ok-bx dk">Join ${c.first}<i>${ICON.plus}</i></a></div>
</section>
<section class="ok-programs" data-zone="programs">
  <div class="ok-ph-head">
    <div data-anim="left"><small class="ok-eye">${c.sportLabel} pathways</small><h2><b>${c.first}</b> programs</h2></div>
    <p data-anim="fade">Every player gets a clear next step, from first touches at age three to college showcases, with coaches who know their name.</p>
  </div>
  <div class="ok-tabs"><a class="on">Boys programs</a><a>Girls programs</a><a>Player development</a></div>
  <div class="ok-prog-row">${progs.map(([sub, name], i) => `
    <a class="ok-prog${i === 1 ? ' alt' : ''}" data-anim="rise"><div class="hz ok-prog-ph"><div class="ph" style="${c.bg(i + 1)}"></div></div><span class="ok-prog-cap"><small>${sub}</small><b>${name}</b></span></a>`).join('')}
  </div>
</section>
<section class="ok-mission">
  <div class="ok-mbg" style="${c.bg(8)}"></div>
  <div class="ok-mwrap">
    <div class="ok-mcard" data-anim="left">
      <small class="ok-eye">Our mission</small>
      <h2>More than a club.</h2>
      <p>${c.name} develops ${c.sportLower} players through honest coaching, real competition and a club that shows up for every family. We measure success by who our players become, on the court and off it.</p>
      <a class="ok-arrowbtn c1">About the club<i>${ICON.arrow}</i></a>
    </div>
    <div class="ok-mphoto" data-anim="fade">${slideshow(c, [4, 9, 7], 'ok-mshow')}<span class="ok-arrows"><b class="l" data-go="prev" aria-label="Previous photo">${ICON.left}</b><b class="r" data-go="next" aria-label="Next photo">${ICON.right}</b></span></div>
    <div class="ok-thumbs">${[4, 9, 7].map((p, i) => `<span class="${i === 0 ? 'on' : ''}" data-show="${i}" style="${c.bg(p)}"></span>`).join('')}<i data-anim="draw"></i></div>
  </div>
</section>
<section class="ok-alumni">
  <div class="ok-al-head">
    <div><h2 data-anim="left"><b>${c.name}</b> alumni and professional legacy</h2><p data-anim="fade">${c.first} players have gone on to college programs, national team camps and professional contracts. Some now coach the next group coming up.</p></div>
    <a class="ok-arrowbtn c1" data-anim="fade">See all alumni<i>${ICON.arrow}</i></a>
  </div>
  <h3 class="ok-rule">${year} commits<i data-anim="draw"></i></h3>
  <div class="ok-commits">${SCHOOLS.map((s, i) => commit(i, s)).join('')}
  </div>
  <h3 class="ok-rule">Professional legacy<i data-anim="draw"></i></h3>
  <div class="ok-commits">${PROS.map(([club, level], i) => commit(i + 8, [club, level, club[0], '#111'], true)).join('')}
  </div>
</section>
<section class="ok-stories">
  <div class="ok-st-head"><h2 data-anim="left"><b>${c.first}</b> stories</h2><a class="ok-arrowbtn c1" data-anim="fade">See all articles<i>${ICON.arrow}</i></a></div>
  ${carousel(stories, 3, 'ok-car')}
</section>
<section class="ok-store">
  ${[['Uniforms', 5], ['Fan store', 10]].map(([t, p]) => `
  <a class="hz ok-tile" data-anim="zoom"><div class="ph" style="${c.bg(p)}"></div><span class="ok-vert" aria-hidden="true">${t}</span><b>${t}</b></a>`).join('')}
</section>
<section class="ok-social">
  <div class="ok-so-head"><h2 data-anim="left"><b>Social</b> wall</h2><div class="ok-tabs-soc"><a>X / Twitter</a><a>Facebook</a><a class="on">Instagram</a></div></div>
  <div class="ok-wall">${[11, 1, 12, 2].map((i) => `<div class="hz" data-anim="zoom"><div class="ph" style="${c.bg(i)}"></div></div>`).join('')}</div>
</section>
<section class="ok-hashband"><p class="ok-hash" data-anim="fade">#WeAre<span>${c.first}</span></p></section>
<footer class="ok-foot">
  <div class="ok-fgrid">
    <div class="ok-fmain">
      <div class="ok-frow">
        <div><h5>${c.first} regions</h5><ul class="ok-dots">${REGIONS.slice(0, 7).map((r) => `<li>${r}</li>`).join('')}</ul></div>
        <div><h5>Our club</h5><a>Boys programs</a><a>Girls programs</a><a>Camps &amp; development</a><a>Events and tournaments</a></div>
      </div>
      <div class="ok-frow b">
        <div><h5>Resources</h5><a>About us</a><a>Club news</a><a>Scholarship program</a><a>Employment</a><a>Sponsors and partners</a></div>
        <div><h5>Families</h5><a>Code of conduct</a><a>Uniform orders</a><a>Travel policy</a><a>Volunteer</a><a>Contact us</a></div>
        <div><h5>${c.name} HQ</h5><p class="ok-addr"><b>Main training center</b>Club office and front desk</p><div class="ok-map" aria-hidden="true"><i></i></div></div>
      </div>
    </div>
    <div class="ok-fside"><h5>Partnerships</h5><div class="ok-partners">${[1, 2, 3, 4, 5, 6].map((n) => `<span class="spon"><b>Logo</b><small>Partner ${n}</small></span>`).join('')}</div>
      ${socials('ok-soc')}</div>
  </div>
  <div class="ok-fbar"><span><a>Member login</a><a>Terms</a><a>Waivers</a><a>Back to top</a></span>${c.credit}</div>
</footer>`);
}
