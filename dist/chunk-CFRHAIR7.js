var Ft=["nevada","bolts","fountain","tph","tnba"],Ot=["volleyball","basketball","soccer","baseball","lacrosse"],J=Object.freeze({style:"nevada",name:"",est:"",sport:"volleyball",primary:"#0B3D91",secondary:"#F5B700",crest:0}),ct=/^#[0-9A-Fa-f]{6}$/,lt=(a,t)=>typeof a=="string"?a.replace(/\s+/g," ").trimStart().slice(0,t):"";function Q(a){let t=a&&typeof a=="object"?a:{};return{style:Ft.includes(t.style)?t.style:J.style,name:lt(t.name,48),est:lt(t.est,24),sport:Ot.includes(t.sport)?t.sport:J.sport,primary:ct.test(t.primary)?t.primary:J.primary,secondary:ct.test(t.secondary)?t.secondary:J.secondary,crest:[0,1,2].includes(t.crest)?t.crest:J.crest}}var It={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},_=a=>String(a??"").replace(/[&<>"']/g,t=>It[t]);var dt="#0B0B0F",pt="#FFFFFF";function mt(a){let t=parseInt(a.slice(1),16);return[t>>16&255,t>>8&255,t&255]}var zt=a=>Math.round(Math.max(0,Math.min(255,a))).toString(16).padStart(2,"0").toUpperCase();function ht(a){return mt(a).map(t=>{let o=t/255;return o<=.03928?o/12.92:((o+.055)/1.055)**2.4}).reduce((t,o,n)=>t+o*[.2126,.7152,.0722][n],0)}function ut(a,t){let[o,n]=[ht(a),ht(t)].sort((r,i)=>i-r);return(o+.05)/(n+.05)}var tt=a=>ut(pt,a)>=ut(dt,a)?pt:dt;function ft(a,t){let o=t<0?0:255,n=Math.abs(t);return"#"+mt(a).map(r=>zt(r+(o-r)*n)).join("")}function vt({primary:a,secondary:t}){return[`--c1:${a}`,`--on1:${tt(a)}`,`--c2:${t}`,`--on2:${tt(t)}`,`--c1-dark:${ft(a,-.45)}`,`--c1-soft:${ft(a,.88)}`].join(";")}var fe=[{id:"navy-gold",label:"Navy & Gold",primary:"#0B2545",secondary:"#F2B705"},{id:"black-red",label:"Black & Red",primary:"#111114",secondary:"#E10600"},{id:"royal-white",label:"Royal & White",primary:"#1D4ED8",secondary:"#FFFFFF"},{id:"green-gold",label:"Forest & Gold",primary:"#0F5132",secondary:"#F2C14E"},{id:"maroon-silver",label:"Maroon & Silver",primary:"#6D1A36",secondary:"#C0C5CE"},{id:"black-teal",label:"Black & Teal",primary:"#0E0E10",secondary:"#14B8A6"},{id:"purple-gold",label:"Purple & Gold",primary:"#4B1D8F",secondary:"#F2B705"},{id:"orange-navy",label:"Orange & Navy",primary:"#F26B1D",secondary:"#0B2545"},{id:"red-white",label:"Red & White",primary:"#C8102E",secondary:"#FFFFFF"},{id:"columbia-navy",label:"Columbia & Navy",primary:"#9BCBEB",secondary:"#0B2545"},{id:"black-volt",label:"Black & Volt",primary:"#0B0B0F",secondary:"#D4FF00"},{id:"crimson-cream",label:"Crimson & Cream",primary:"#9E1B32",secondary:"#F3E9D2"}];var jt=new Set(["of","the","club","and","&","a"]);function Ut(a){return String(a||"").split(/\s+/).filter(o=>o&&!jt.has(o.toLowerCase())).slice(0,3).map(o=>[...o][0].toUpperCase()).join("")}var et={volleyball:'<circle cx="12" cy="12" r="9"/><path d="M12 3c-1 4 0 7 3 9M3.6 9c4 0 7 1.5 8.4 3M20.4 9c-3 1-6 3-7.5 7M7 19.5c1-3 3-5.5 5-7.5"/>',basketball:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8"/>',soccer:'<circle cx="12" cy="12" r="9"/><path d="M12 8l3.2 2.3-1.2 3.7h-4l-1.2-3.7z M12 8V3.5M15.2 10.3l4.3-1.4M14 14l2.7 3.6M10 14l-2.7 3.6M8.8 10.3L4.5 8.9"/>',baseball:'<circle cx="12" cy="12" r="9"/><path d="M7 4.8c2 2 2.5 4.6 2 7.2-.5 2.6-1.4 4.6-2.8 6.4M17 4.8c-2 2-2.5 4.6-2 7.2.5 2.6 1.4 4.6 2.8 6.4"/>',lacrosse:'<path d="M5 20l9-9"/><path d="M14 11c-1.5-2.5-.5-6 2-7s5 1 4.5 3.5S16.5 12.5 14 11z"/>',football:'<ellipse cx="12" cy="12" rx="9.5" ry="6" transform="rotate(-35 12 12)"/><path d="M9.5 14.5l5-5M10.5 11.5l2 2M12 10l2 2M9 13l2 2"/>'},gt=[(a,t)=>`<path d="M60 6l46 14v34c0 30-20 50-46 60C34 104 14 84 14 54V20z" fill="${a}" stroke="${t}" stroke-width="6"/>`,(a,t)=>`<circle cx="60" cy="60" r="52" fill="${a}" stroke="${t}" stroke-width="6"/><circle cx="60" cy="60" r="40" fill="none" stroke="${t}" stroke-width="2" stroke-dasharray="3 5"/>`,(a,t)=>`<path d="M60 6l46 26v56L60 114 14 88V32z" fill="${a}" stroke="${t}" stroke-width="6" stroke-linejoin="round"/>`],be=a=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${et[a]||et.volleyball}</svg>`;function at(a,t=0){let o=a.primary||"#0B3D91",n=a.secondary||"#F5B700",r=tt(o),i=_(Ut(a.name)||"YC"),s=i.length>2?30:38,e=et[a.sport]||et.volleyball,l=gt[t]||gt[0];return`<svg class="crest" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${i} crest">`+l(o,n)+`<g transform="translate(48 22)" fill="none" stroke="${r}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color:${r}"><svg width="24" height="24" viewBox="0 0 24 24">${e}</svg></g><text x="60" y="${t===1?82:80}" text-anchor="middle" font-family="Lexend Deca, Arial Black, sans-serif" font-weight="800" font-size="${s}" fill="${r}" letter-spacing="1">${i}</text></svg>`}var we="https://tyrsqusxjgqfqelrrmqg.supabase.co",$e="sb_publishable_FHJLX1yCZNDC1uaymHDQEQ_UXb_2VRt",bt="https://tyrsqusxjgqfqelrrmqg.supabase.co/storage/v1/object/public/avca";var yt={volleyball:{label:"Volleyball",photos:["vb-spike","vb-block","vb-serve","vb-bench","vb-dig","vb-coach","vb-jump","vb-hold","vb-ready","vb-gym","vb-ball","vb-net","vb-dark"],programs:["Club Teams","Beach","Clinics","Summer Camps"],more:["Private Lessons","Tryouts","Rec League","Tournaments","Strength & Speed","College Recruiting"],camps:["Skills Clinics","Pre-Tryouts","Summer Camps","School Programs"],news:["Tryout dates are set for next season","Our 16s qualified for nationals","Beach registration opens this week"]},basketball:{label:"Basketball",photos:["bb-practice"],programs:["Travel Teams","Skills Academy","Leagues","Summer Camps"],more:["Private Training","Tryouts","Rec League","Tournaments","Shooting Lab","College Recruiting"],camps:["Skills Clinics","Pre-Tryouts","Summer Camps","School Programs"],news:["Tryout dates are set for next season","Our 15U team won the spring classic","Summer camp registration is open"]},soccer:{label:"Soccer",photos:["sc-action","sc-team"],programs:["Competitive","Recreational","Academy","Summer Camps"],more:["Goalkeeper Training","Tryouts","Futsal","Tournaments","Speed & Agility","College ID"],camps:["ID Clinics","Pre-Tryouts","Summer Camps","School Programs"],news:["Tryout dates are set for next season","Our U14 girls won the state cup","Fall rec registration is open"]},baseball:{label:"Baseball",photos:["base-action"],programs:["Travel Teams","Showcases","Lessons","Summer Camps"],more:["Pitching Lab","Tryouts","Rec League","Tournaments","Strength & Speed","College Recruiting"],camps:["Hitting Clinics","Pre-Tryouts","Summer Camps","Catcher Camp"],news:["Tryout dates are set for next season","Our 14U team took the regional title","Winter lessons are open"]},lacrosse:{label:"Lacrosse",photos:["lax-action"],programs:["Club Teams","Box League","Clinics","Summer Camps"],more:["Goalie Training","Tryouts","Rec League","Tournaments","Faceoff Lab","College Recruiting"],camps:["Skills Clinics","Pre-Tryouts","Summer Camps","School Programs"],news:["Tryout dates are set for next season","Our 2029s went 5-0 at the fall classic","Box league registration is open"]}},q=["North","South","East","West","Central","Metro","Lakeside","Riverside","Valley","Coastal","Summit","Harbor"],wt=a=>`${bt}/photos/${a}.webp`;function N(a){let t=yt[a.sport]||yt.volleyball,o=(a.name||"").trim()||"Your Club Name",n=/(19|20)\d{2}/.exec(a.est||""),r=o.replace(/[^A-Za-z0-9]+/g,"").toLowerCase()||"yourclub";return{d:a,name:_(o),first:_(o.split(" ")[0]),handle:_(r),est:_((a.est||"").trim()),year:n?n[0]:"",years:n?Math.max(1,new Date().getFullYear()-Number(n[0])):12,sport:t,sportLabel:_(t.label),sportLower:_(t.label.toLowerCase()),crest:(i="")=>`<span class="crest-wrap ${i}">${at(a,a.crest)}</span>`,crestAlt:(i,s="")=>`<span class="crest-wrap ${s}">${at(a,i)}</span>`,vars:vt(a),p:i=>wt(t.photos[(i%t.photos.length+t.photos.length)%t.photos.length]),bg:i=>`background-image:url(${wt(t.photos[(i%t.photos.length+t.photos.length)%t.photos.length])})`}}var F=(a,t,o)=>`<div class="site tpl-${a}" style="${t.vars}">${o}</div>`,Y=(a,t="")=>`<div class="ticker ${t}"><div class="ticker-track" data-anim="ticker">${`<span>${a}</span>`.repeat(6)}</div></div>`,L=(a,t,o="")=>`<div class="bg-show ${o}" data-anim="slideshow">${t.map((n,r)=>`<i class="${r===0?"on":""}" style="${a.bg(n)}"></i>`).join("")}</div>`,j=(a,t,o="",n=!0)=>`<div class="car ${o}" data-anim="carousel" data-per="${t}" style="--per:${t}"><div class="car-vp"><div class="trk">${a.join("")}</div></div>${n?`<nav aria-hidden="true">${a.slice(0,Math.max(1,a.length-t+1)).map((r,i)=>`<b class="${i===0?"on":""}"></b>`).join("")}</nav>`:""}</div>`,x={arrow:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',plus:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',chevrons:'<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7l6 5 6-5M6 13l6 5 6-5"/></svg>',info:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',menu:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',news:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 8h10M7 12h6M7 16h10"/></svg>',play:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',pause:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',left:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',right:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',pin:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>'},Ht={ig:'<path d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm4 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.2-1.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>',fb:'<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z"/>',x:'<path d="M4 4h4.5l4 5.6L17.2 4H20l-6.2 7.2L20.5 20H16l-4.4-6L6.5 20H3.8l6.6-7.6z"/>',yt:'<path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>'},E=(a="")=>`<span class="soc ${a}">${["ig","fb","x","yt"].map(t=>`<i><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">${Ht[t]}</svg></i>`).join("")}</span>`,K=a=>`<span class="spon"><b>Sponsor</b><small>Logo ${a}</small></span>`,O='<span class="credit">Website by <b>LeagueApps</b></span>';function $t(a){let t=N(a),o=t.sport,n=o.programs.slice(0,3).concat(o.more).slice(0,7),r=o.news.concat([`Coach spotlight: meet our ${t.sportLower} staff`,"Volunteer of the season"]).map((i,s)=>`
    <article class="nv-card"><div class="hz nv-card-ph"><div class="ph" style="${t.bg(s+2)}"></div></div><small><b>${["Tryouts","Teams","Registration","Spotlight","Community"][s]}</b> &nbsp;\u2022&nbsp; This season</small><h4>${i}</h4></article>`);return F("nevada",t,`
<header class="nv-nav" data-zone="nav">
  <div class="nv-top">${E("nv-soc")}<span><a>Account Login</a><a>Contact</a></span></div>
  <div class="nv-bar">
    <nav class="nv-links"><a>Programs</a><a>About</a><a>Resources</a></nav>
    <div class="nv-tab">${t.crest("sm")}<span class="nv-word">${t.name}</span></div>
    <nav class="nv-links right"><a>Calendar</a><a>Teams</a><a>News &amp; Updates</a></nav>
  </div>
</header>
<section class="nv-hero" data-zone="hero">
  ${L(t,[0,4,6])}
  <div class="nv-hero-inner">
    ${t.est?`<p class="nv-est" data-anim="fade">${t.est}</p>`:""}
    <h1 data-anim="rise">${t.name}</h1>
    <p data-anim="rise">Year-round ${t.sportLower} for every age and every level, built around great coaching and a club that feels like family.</p>
    <div class="nv-btns" data-anim="rise"><a class="nv-btn">View Our Programs <i>${x.arrow}</i></a><a class="nv-btn">All Registrations <i>${x.info}</i></a></div>
    <span class="nv-down">${x.chevrons}</span>
  </div>
</section>
<section class="nv-sports" data-zone="programs">
  <span class="nv-mark" aria-hidden="true">${t.crest("")}</span>
  <div class="nv-head"><h2 data-anim="left">${t.sportLabel} for All</h2>${t.crest("md")}</div>
  <div class="nv-rule"><span data-anim="draw"></span><p data-anim="fade">From first serve to college showcase, ${t.name} has a place for every player. Find your program and register in minutes.</p></div>
  <div class="nv-grid">
    <div class="nv-tile intro" data-anim="zoom"><div class="ph" style="${t.bg(9)}"></div><h3>Current Programs</h3><p><b>Registration is open.</b> Spots fill fast, so lock yours in before tryouts.</p></div>
    ${n.map((i,s)=>`<div class="nv-tile hz" data-anim="zoom"><div class="ph" style="${t.bg(s+1)}"></div><span>${i}</span></div>`).join("")}
  </div>
</section>
<section class="nv-news">
  <div class="nv-news-head"><h3 data-anim="left">What's Happening</h3><a class="nv-btn sm">See All Updates <i>${x.news}</i></a></div>
  ${j(r,3,"nv-car")}
</section>
<section class="nv-tickband">${Y(`${t.sportLabel} &nbsp;\u2022&nbsp; #${t.first}Pride &nbsp;\u2022&nbsp; `,"nv-tick")}</section>
<section class="nv-about">
  <div class="nv-about-body">
    <div class="txt" data-anim="left"><h2>About ${t.name}</h2><p>We develop confident athletes and good teammates. Our coaches meet players where they are and help them reach the next level, on the court and off it.</p><p>Every family gets one point of contact, clear schedules and a club that answers the phone.</p><a class="nv-btn ol">Our Mission <i>${x.arrow}</i></a></div>
    <div class="nv-stripes" aria-hidden="true"></div>
    <div class="ph" data-anim="kenburns" style="${t.bg(1)}"></div>
  </div>
</section>
<section class="nv-hub">
  <div class="nv-hub-head"><h3 data-anim="left">Resource Hub</h3><i data-anim="draw"></i></div>
  <div class="nv-hub-cards">${[["Help & FAQs","Answers on registration, payments, uniforms and schedules."],["Join Our Team","Coaching and volunteer spots for the coming season."],["Contact Us","Reach the front office. We reply within one business day."]].map(([i,s],e)=>`
    <article class="nv-hub-card" data-anim="rise"><div class="hz nv-hub-ph"><div class="ph" style="${t.bg(e+5)}"></div></div><div class="nv-hub-body"><h4>${i.replace("&","&amp;")}</h4><p>${s}</p><a>Learn More</a></div></article>`).join("")}</div>
</section>
<section class="nv-social">
  <h5 data-anim="fade">@${t.handle}</h5>
  <div class="nv-ig">${[3,7,0,8].map(i=>`<div class="hz" data-anim="zoom"><div class="ph" style="${t.bg(i)}"></div></div>`).join("")}</div>
  <div class="nv-spon-head"><h5>${t.first} Sponsors</h5><i></i></div>
</section>
<section class="nv-spons" aria-label="Sponsors">${[1,2,3,4,5,6,7,8].map(i=>`<span class="spon"><b>Logo</b><small>Sponsor ${i}</small></span>`).join("")}</section>
<footer class="nv-foot">
  <div class="nv-foot-logo">${t.crest("sm")}<span>${t.name}</span></div>
  <nav class="nv-foot-main"><a>Programs</a><a>Teams</a><a>Calendar</a><a>About</a></nav>
  <nav class="nv-foot-sub"><a>Registration</a><a>Tryouts</a><a>Coaches</a><a>Field status</a><a>Policies</a></nav>
  ${E("nv-foot-soc")}
  <div class="nv-foot-bar"><span>Account Login &nbsp;|&nbsp; Contact &nbsp;|&nbsp; Terms &nbsp;|&nbsp; Privacy</span>${O}</div>
</footer>`)}var Gt=[["Northern State","D1","N","#1d3f8f"],["Lakeview University","D1","L","#7a1f2b"],["Capital College","D3","C","#0f6b3a"],["Bayside University","D1","B","#c2581b"],["Granite Tech","D2","G","#4a4f57"],["Ridgeway College","D1","R","#5a2d82"],["Westfield State","D2","W","#1d3f8f"],["Prairie University","D1","P","#7a1f2b"]],Wt=[["Atlantic FC","Pro"],["Metro United","Pro"],["National Team","U20 camp"],["Harbor SC","Coach"]],Yt=["Riley Adams","Casey Nguyen","Harper Lewis","Quinn Patel","Emery Scott","Rowan Diaz","Jordan Reyes","Avery Brooks","Maya Chen","Sofia Alvarez","Kendall Price","Tessa Morgan"],Vt=a=>{let[t,...o]=a.split(" ");return`<b>${t}</b> ${o.join(" ")}`},kt=(a,[t,o,n,r],i=!1)=>`
      <div class="ok-commit${i?" pro":""}" data-anim="rise"><span class="ok-mono" style="color:${r}">${n}</span><span class="ok-who"><span class="ok-pn">${Vt(Yt[a])}</span><small>${t} <em>${o}</em></small></span></div>`;function xt(a){let t=N(a),o=new Date().getFullYear(),n=[["Ages 3 to 7",t.sport.programs[2]],["Ages 8 to 12",t.sport.programs[0]],["High school",t.sport.programs[1]],["All ages",t.sport.programs[3]]],r=["Spotlight","Club news","General","Spotlight","Club news","General"],i=[...t.sport.news,...t.sport.news].map((s,e)=>`
    <article class="ok-story"><div class="hz ok-story-ph"><div class="ph" style="${t.bg(e+2)}"></div></div><div class="ok-story-body"><p class="ok-meta"><b>${r[e]}</b><span>${["Feb 12","Feb 9","Feb 3","Jan 28","Jan 21","Jan 14"][e]}, ${o}</span></p><h4>${s}</h4></div></article>`);return F("bolts",t,`
<section class="ok-hero" data-zone="hero">
  ${L(t,[0,3,6],"ok-bg")}
  <header class="ok-head">
    <div class="ok-nav" data-zone="nav">${t.crest("sm")}<nav><a>Regions</a><a>Boys</a><a>Girls</a><a>Camps &amp; clinics</a><a>Our club</a><a>Events</a><a>Community</a></nav><span class="ok-sp"></span><a class="ok-join">Join ${t.first}</a><a class="ok-login">${x.arrow} Login</a><a class="ok-burger" aria-label="Menu">${x.menu}</a></div>
    <p class="ok-announce">Tryouts for next season open soon. Register to get the dates first.</p>
  </header>
  <div class="ok-copy">
    ${t.est?`<p class="ok-est" data-anim="fade">${t.est}</p>`:""}
    <h1 data-anim="rise"><span class="lt">Play for</span> <span class="hv">${t.name}</span></h1>
    <p class="ok-tag" data-anim="fade"><b>Tradition of development.</b> Commitment to excellence.</p>
  </div>
  <div class="ok-btns" data-anim="rise"><a class="ok-bx c1">Who we are<i>${x.plus}</i></a><a class="ok-bx dk">Join ${t.first}<i>${x.plus}</i></a></div>
</section>
<section class="ok-programs" data-zone="programs">
  <div class="ok-ph-head">
    <div data-anim="left"><small class="ok-eye">${t.sportLabel} pathways</small><h2><b>${t.first}</b> programs</h2></div>
    <p data-anim="fade">Every player gets a clear next step, from first touches at age three to college showcases, with coaches who know their name.</p>
  </div>
  <div class="ok-tabs"><a class="on">Boys programs</a><a>Girls programs</a><a>Player development</a></div>
  <div class="ok-prog-row">${n.map(([s,e],l)=>`
    <a class="ok-prog${l===1?" alt":""}" data-anim="rise"><div class="hz ok-prog-ph"><div class="ph" style="${t.bg(l+1)}"></div></div><span class="ok-prog-cap"><small>${s}</small><b>${e}</b></span></a>`).join("")}
  </div>
</section>
<section class="ok-mission">
  <div class="ok-mbg" style="${t.bg(8)}"></div>
  <div class="ok-mwrap">
    <div class="ok-mcard" data-anim="left">
      <small class="ok-eye">Our mission</small>
      <h2>More than a club.</h2>
      <p>${t.name} develops ${t.sportLower} players through honest coaching, real competition and a club that shows up for every family. We measure success by who our players become, on the court and off it.</p>
      <a class="ok-arrowbtn c1">About the club<i>${x.arrow}</i></a>
    </div>
    <div class="ok-mphoto" data-anim="fade">${L(t,[4,9,7],"ok-mshow")}<span class="ok-arrows"><b class="l">${x.left}</b><b class="r">${x.right}</b></span></div>
    <div class="ok-thumbs">${[4,9,7].map((s,e)=>`<span class="${e===0?"on":""}" style="${t.bg(s)}"></span>`).join("")}<i data-anim="draw"></i></div>
  </div>
</section>
<section class="ok-alumni">
  <div class="ok-al-head">
    <div><h2 data-anim="left"><b>${t.name}</b> alumni and professional legacy</h2><p data-anim="fade">${t.first} players have gone on to college programs, national team camps and professional contracts. Some now coach the next group coming up.</p></div>
    <a class="ok-arrowbtn c1" data-anim="fade">See all alumni<i>${x.arrow}</i></a>
  </div>
  <h3 class="ok-rule">${o} commits<i data-anim="draw"></i></h3>
  <div class="ok-commits">${Gt.map((s,e)=>kt(e,s)).join("")}
  </div>
  <h3 class="ok-rule">Professional legacy<i data-anim="draw"></i></h3>
  <div class="ok-commits">${Wt.map(([s,e],l)=>kt(l+8,[s,e,s[0],"#111"],!0)).join("")}
  </div>
</section>
<section class="ok-stories">
  <div class="ok-st-head"><h2 data-anim="left"><b>${t.first}</b> stories</h2><a class="ok-arrowbtn c1" data-anim="fade">See all articles<i>${x.arrow}</i></a></div>
  ${j(i,3,"ok-car")}
</section>
<section class="ok-store">
  ${[["Uniforms",5],["Fan store",10]].map(([s,e])=>`
  <a class="hz ok-tile" data-anim="zoom"><div class="ph" style="${t.bg(e)}"></div><span class="ok-vert" aria-hidden="true">${s}</span><b>${s}</b></a>`).join("")}
</section>
<section class="ok-social">
  <div class="ok-so-head"><h2 data-anim="left"><b>Social</b> wall</h2><div class="ok-tabs-soc"><a>X / Twitter</a><a>Facebook</a><a class="on">Instagram</a></div></div>
  <div class="ok-wall">${[11,1,12,2].map(s=>`<div class="hz" data-anim="zoom"><div class="ph" style="${t.bg(s)}"></div></div>`).join("")}</div>
</section>
<section class="ok-hashband"><p class="ok-hash" data-anim="fade">#WeAre<span>${t.first}</span></p></section>
<footer class="ok-foot">
  <div class="ok-fgrid">
    <div class="ok-fmain">
      <div class="ok-frow">
        <div><h5>${t.first} regions</h5><ul class="ok-dots">${q.slice(0,7).map(s=>`<li>${s}</li>`).join("")}</ul></div>
        <div><h5>Our club</h5><a>Boys programs</a><a>Girls programs</a><a>Camps &amp; development</a><a>Events and tournaments</a></div>
      </div>
      <div class="ok-frow b">
        <div><h5>Resources</h5><a>About us</a><a>Club news</a><a>Scholarship program</a><a>Employment</a><a>Sponsors and partners</a></div>
        <div><h5>Families</h5><a>Code of conduct</a><a>Uniform orders</a><a>Travel policy</a><a>Volunteer</a><a>Contact us</a></div>
        <div><h5>${t.name} HQ</h5><p class="ok-addr"><b>Main training center</b>Club office and front desk</p><div class="ok-map" aria-hidden="true"><i></i></div></div>
      </div>
    </div>
    <div class="ok-fside"><h5>Partnerships</h5><div class="ok-partners">${[1,2,3,4,5,6].map(s=>`<span class="spon"><b>Logo</b><small>Partner ${s}</small></span>`).join("")}</div>
      ${E("ok-soc")}</div>
  </div>
  <div class="ok-fbar"><span><a>Member login</a><a>Terms</a><a>Waivers</a><a>Back to top</a></span>${O}</div>
</footer>`)}function Ct(a){let t=N(a),o=t.sport,n=/\b(club|academy|vbc|fc|sc|association)\b/i.test(a.name||"")?t.sportLabel:`${t.sportLabel} Club`,r=["Ages 12U-18U","Ages 8U-11U","Ages 6U-10U","All ages"],i=(e,l,f)=>`<article class="fc-card" data-anim="rise"><div class="hz fc-ph"><div class="ph" style="${t.bg(f)}"></div></div><div class="fc-cap"><small>${l}</small><h3>${e}</h3></div></article>`,s=o.news.concat([`Meet our new ${t.sportLower} director`,"Spring schedule is posted"]).map((e,l)=>`
    <article class="fc-news-card"><div class="hz fc-news-ph"><div class="ph" style="${t.bg(l+4)}"></div></div><div class="fc-news-body"><h4>${e}</h4><small>${["Spotlight","Teams","Registration","Club news","Schedules"][l]} &nbsp;\u2022&nbsp; ${t.name}</small></div><a class="fc-read">Read Article</a></article>`);return F("fountain",t,`
<header class="fc-nav" data-zone="nav">
  <div class="fc-util">${E("fc-soc")}<a>Account Login</a></div>
  <nav><span class="fc-side"><a>Programs</a><a>Teams</a><a>Tryouts</a><a>Camps</a></span>${t.crest("md")}<span class="fc-side"><a>Calendar</a><a>About</a><a>News</a><a>Contact</a></span></nav>
</header>
<section class="fc-hero" data-zone="hero">
  ${L(t,[1,6,4])}
  <div class="fc-copy">
    ${t.est?`<p class="fc-est" data-anim="fade">${t.est}</p>`:""}
    <h1 data-anim="rise"><b>${t.name}</b><span>${n}</span></h1>
    <p data-anim="rise">Welcome to ${t.name} &nbsp;\u2022&nbsp; Find your new ${t.sportLower} home</p>
    <div class="fc-btns" data-anim="rise"><a class="fc-btn c1">Registrations <i>${x.plus}</i></a><a class="fc-btn c2">Why ${t.first} <i>${x.plus}</i></a></div>
  </div>
</section>
<section class="fc-sec fc-progs" data-zone="programs">
  <div class="fc-head"><h2 data-anim="left">Our Programs</h2><span class="rule" data-anim="draw"></span>${t.crest("xs")}</div>
  <p class="fc-lead" data-anim="fade">Every level and every age, one club. Pick the program that fits your player and register in a few minutes.</p>
  <div class="fc-cards">${o.programs.map((e,l)=>i(e,r[l],l)).join("")}</div>
</section>
<section class="fc-band">
  ${L(t,[0,2,7])}
  <div class="fc-band-crest" data-anim="zoom">${t.crest("xl")}</div>
  <span class="fc-band-tag">${t.name} highlights</span>
</section>
<section class="fc-sec fc-camps">
  <i class="fc-bar a" aria-hidden="true"></i><i class="fc-bar b" aria-hidden="true"></i><i class="fc-bar c" aria-hidden="true"></i>
  <div class="fc-head"><h2 data-anim="left">Camps &amp; Clinics</h2><span class="rule" data-anim="draw"></span></div>
  <p class="fc-lead" data-anim="fade">Sharpen skills between seasons with ${t.name} coaches. Small groups, real reps, every age.</p>
  <div class="fc-cards">${o.camps.map((e,l)=>i(e,["Off-season","Spring","June to August","Partner schools"][l],l+4)).join("")}</div>
</section>
<section class="fc-sec fc-whosec">
  <i class="fc-bar d" aria-hidden="true"></i>
  <div class="fc-who">
    <div class="fc-who-ph">${L(t,[5,3,8])}<span class="fc-who-dots"><b class="on"></b><b></b><b></b></span></div>
    <div class="fc-who-txt" data-anim="right">
      <small>About our club</small>
      <h2>Who we are</h2>
      <p>${t.name} is a competitive youth ${t.sportLower} club built on high-level coaching and a team-first culture. We develop the whole player, with teammates, coaches and parents working toward the same goal.</p>
      <a class="fc-btn c2 lg">About Our Club <i>${x.arrow}</i></a>
    </div>
  </div>
</section>
<section class="fc-sec fc-partners">
  <small class="fc-eyebrow" data-anim="fade">Partnerships &amp; affiliations</small>
  <h2 data-anim="rise">${t.name} Partners &amp; Sponsors</h2>
  <p data-anim="fade">The businesses and organizations that keep our fees low and our players on the ${t.sportLower==="soccer"?"field":"court"}.</p>
  <div class="fc-label"><span>Partners &amp; sponsors</span><i data-anim="draw"></i></div>
  <div class="fc-logos">${[1,2,3,4,5].map(e=>`<div class="fc-logo" data-anim="rise">${K(e)}<small>Partner</small></div>`).join("")}</div>
  <div class="fc-label"><span>Affiliate organizations</span><i data-anim="draw"></i></div>
  <div class="fc-logos">${[0,1,2,0,1].map((e,l)=>`<div class="fc-logo aff" data-anim="rise">${t.crestAlt(e,"xs")}<small>${["State Association","Regional League","Youth Alliance","Officials Board","Coaches Network"][l]}</small></div>`).join("")}</div>
</section>
<section class="fc-sec fc-news">
  <div class="fc-news-head"><h2 data-anim="left">${t.name} News</h2><a class="fc-btn c2 sm">See All Articles <i>${x.arrow}</i></a></div>
  ${j(s,3,"fc-car")}
</section>
<section class="fc-strip" aria-label="Photo strip">${[9,2,6,1].map(e=>`<div class="hz"><div class="ph" style="${t.bg(e)}"></div></div>`).join("")}</section>
<footer class="fc-foot">
  <div class="fc-foot-top">${t.crest("sm")}<span class="fc-foot-name">${t.name}</span>${E()}</div>
  <div class="fc-foot-grid">
    <div class="fc-cols">
      <div><h5>Club ${t.sportLower}</h5><a>Programs</a><a>Teams</a><a>Tryouts</a><a>Camps &amp; clinics</a><a>Calendar</a></div>
      <div><h5>Resources &amp; links</h5><a>Events</a><a>Structure &amp; pathway</a><a>Resource center</a><a>Contact us</a><a>Refund policy</a></div>
      <div><h5>Club</h5><a>About</a><a>Coaches</a><a>News</a><a>Sponsors</a><a>Careers</a></div>
      <div class="fc-connect"><h5>Connect with us</h5><p><b>Main:</b> info@${t.handle}.com</p><p><b>Registrar:</b> registrar@${t.handle}.com</p><p><b>Coaching:</b> coaches@${t.handle}.com</p></div>
    </div>
    <div class="fc-foot-spon"><h5>Partners &amp; sponsors</h5>${K(1)}</div>
  </div>
  <div class="fc-foot-bar"><span>Member Login &nbsp;\u2022&nbsp; Back to Top</span>${O}</div>
</footer>`)}function At(a){let t=N(a),o=(i,s)=>`<a class="tp-b ${s}">${i}<i>${x.arrow}</i></a>`,n=(i,s,e,l,f=0)=>`<div class="tp-stat" data-anim="fade"><div class="ph" style="${t.bg(l)}"></div><b data-anim="count" data-to="${i}" data-suffix="${s}" data-dec="${f}">${f?i.toFixed(f):i.toLocaleString("en-US")}${s}</b><span>${e}</span></div>`,r=[5,0,6,3,8,2,9].map((i,s)=>`<div class="tp-voice${s===2?" big":""}"><div class="ph" style="${t.bg(i)}"></div><span class="tp-play">${x.play}</span></div>`);return F("tph",t,`
<div class="tp-util"><a>Parents</a><a>Alumni</a><a>Shop</a><a>Contact</a></div>
<header class="tp-nav" data-zone="nav">${t.crest("sm")}<span class="tp-word">${t.name}</span><nav><a>Find Your Team</a><a>Programs</a><a>Training</a><a>Recruiting</a><a>About</a></nav><a class="tp-apply">Apply Today</a></header>
<section class="tp-hero" data-zone="hero">
  ${L(t,[2,6,7])}
  <div class="tp-copy">
    <p class="tp-kicker" data-anim="fade">${t.name}${t.est?` &nbsp;/&nbsp; ${t.est}`:""}</p>
    <h1 data-anim="rise">What will your impact be?</h1>
    <p data-anim="rise">${t.name} exists to develop the whole athlete: skills, confidence and character, on the court and in the classroom.</p>
    <div class="tp-btns" data-anim="rise">${o("Find Your Team","w")}${o("Register Today","c")}</div>
  </div>
</section>
<section class="tp-split" data-zone="programs">
  <div class="tp-split-txt" data-anim="left"><h2>Built for athletes who want more</h2><p>A ${t.sportLower} program designed for players who are ready to train with purpose and compete at the highest level they can reach. Coaches set the plan; players own the work.</p><div class="tp-btns">${o("Training","g")}${o("Competing","c")}</div></div>
  <div class="tp-panel a hz" data-anim="right"><div class="ph" style="${t.bg(0)}"></div><span>Training</span></div>
  <div class="tp-panel b hz" data-anim="right"><div class="ph" style="${t.bg(3)}"></div><span>Competing</span></div>
</section>
<section class="tp-progs">
  <div class="tp-progs-head" data-anim="left"><small>Programs</small><h2>Find your program</h2></div>
  <div class="tp-progs-row">${t.sport.programs.map((i,s)=>`<a class="tp-prog hz" data-anim="rise"><div class="ph" style="${t.bg(s+1)}"></div><span>${i}</span><i>${x.arrow}</i></a>`).join("")}</div>
</section>
<section class="tp-locs">
  <div class="tp-locs-card">
    <div class="tp-locs-ph">${L(t,[5,9,4])}<span class="tp-dots"><b class="on"></b><b></b><b></b><b></b></span></div>
    <div class="tp-locs-txt" data-anim="right">${t.crest("xs")}<h2>6 training sites across the region</h2><p>${t.name} runs practices and clinics close to home, so families spend less time in the car and players get more reps.</p>${o("Find Your Site","w")}</div>
  </div>
</section>
<section class="tp-impact">
  <div class="tp-imp-top">
    <div class="tp-imp-txt" data-anim="left"><small>Our impact</small><h2>Player success numbers</h2><p>What a season with ${t.name} adds up to, on the court and in the classroom.</p></div>
    ${n(3.6,"","Average GPA",5,1)}${n(88,"%","On the honor roll",1)}
  </div>
  <div class="tp-imp-row">${n(150,"+","Players trained",7)}${n(80,"+","College commits",2)}${n(t.years,"","Seasons strong",4)}${n(25,"+","Teams",9)}</div>
</section>
<section class="tp-voices">
  <div class="tp-voices-head"><div data-anim="left"><small>Our impact</small><h2><b>${t.first} in their</b><span>own words</span></h2></div><p data-anim="fade">Players and parents on what changed after a season with us: the coaching, the friendships and the confidence they carry into everything else.</p></div>
  ${j(r,5,"tp-car",!1)}
</section>
<section class="tp-stories">
  <div class="tp-stories-head"><div data-anim="left"><small>News &amp; stories</small><h2>At the ${t.sportLower==="volleyball"?"gym":"club"}</h2></div><p data-anim="fade">Recaps, commitments and the people behind ${t.name}.</p></div>
  ${t.sport.news.map((i,s)=>`<article class="tp-story${s===0?" hot":""}" data-anim="rise"><div class="hz"><div class="ph" style="${t.bg(s+6)}"></div></div><h3>${i}</h3><p>${["Dates, locations and what to bring. Every age group, every level.","The run, the matches that decided it and what comes next for the group.","How to sign up, which sessions fit which ages and when spots close."][s]}</p></article>`).join("")}
</section>
<section class="tp-cta">
  ${L(t,[7,0])}
  <div class="tp-cta-in">${t.crest("sm")}<h2 data-anim="rise">Start your journey.</h2><p data-anim="fade">${t.name} exists to develop the whole athlete, in and beyond the game.</p><div class="tp-btns" data-anim="rise">${o("Find Your Team","w")}${o("Apply Today","c")}</div></div>
</section>
<footer class="tp-foot">
  <div class="tp-foot-in">
    <div class="tp-foot-main">
      <div class="tp-foot-top"><span class="tp-foot-id">${t.crest("sm")}<b>${t.name}</b></span><span class="tp-hash">#Train${t.first}</span></div>
      <div class="tp-foot-cols">
        <div><h5>Programs</h5><a>Club teams</a><a>Camps &amp; clinics</a><a>Private training</a><a>Tournaments</a><a>Recruiting</a></div>
        <div><h5>Inside ${t.first}</h5><a>About</a><a>Coaches</a><a>Careers</a><a>FAQs</a><a>Policies</a></div>
      </div>
      <div class="tp-foot-cols">
        <div><h5>Get help</h5><p><b>General questions:</b> info@${t.handle}.com</p>${E("tp-soc")}</div>
        <div><h5>Find us</h5><p>Main gym and front office</p><div class="tp-map" aria-hidden="true">${x.pin}</div></div>
      </div>
    </div>
    <div class="tp-foot-spon"><h5>Partners &amp; sponsors</h5><div>${[1,2,3,4,5,6].map(K).join("")}</div></div>
  </div>
  <div class="tp-foot-bar"><span>Member Login &nbsp;\u2022&nbsp; Contact &nbsp;\u2022&nbsp; Back to Top</span>${O}</div>
</footer>`)}function Mt(a){let t=N(a),n=t.sport.programs.slice(0,3).concat(["Leagues","Teams","Tournaments"]).slice(0,6),r=t.year||"2005",i=[["Champions","gold"],["Schedule","red"],["Tryouts","ink"],["Teams","blue"],["Events","red"],["Committed","violet"]];return F("tnba",t,`
<header class="tn-nav" data-zone="nav">${t.crest("sm")}<nav><a>Regions</a><a>Programs</a><a>Teams</a><a>Alumni</a><a>Store</a><a>About</a></nav><span class="tn-sp"></span>${E("tn-soc")}</header>
<section class="tn-hero" data-zone="hero">
  ${L(t,[0,6,2])}
  <div class="tn-copy">
    <h1 data-anim="rise"><span>Greatness isn't born.</span><b>It's earned.</b></h1>
    <p data-anim="rise">${t.name} provides year-round ${t.sportLower} programming for teams, athletes and coaches${t.est?`, ${t.est.replace(/^est\.?\s*/i,"since ")}`:""}.</p>
    <a class="tn-btn" data-anim="rise">Find a Program<i></i></a>
  </div>
</section>
<section class="tn-band">${Y(`${t.sportLabel} Performance &nbsp;\u2022&nbsp; Youth Development &nbsp;\u2022&nbsp; `,"tn-tick")}</section>
<section class="tn-we" data-zone="programs">
  <span class="tn-ghost" aria-hidden="true">Locations</span>
  <h2 data-anim="rise">We are ${t.name}.</h2>
  <p class="tn-sans" data-anim="fade">${t.name} knows how much the right coaching matters to young ${t.sportLower} players. Every program is built around getting players better and keeping the game fun.</p>
  <div class="tn-sel" data-anim="fade"><span>Select a location to see available programs</span><i data-anim="draw"></i></div>
  <div class="tn-locs">${q.slice(0,12).map((s,e)=>`<div class="tn-loc${e===2?" hot":""}" data-anim="zoom"><div class="ph" style="${t.bg(e+3)}"></div>${t.crestAlt(e%3,"xs")}<span>${s}</span></div>`).join("")}</div>
</section>
<section class="tn-band">${Y(`${t.sportLabel} Performance &nbsp;\u2022&nbsp; Youth Development &nbsp;\u2022&nbsp; `,"tn-tick light")}</section>
<section class="tn-impact">
  <div class="tn-impact-head">
    <h2 data-anim="rise">We <em>positively</em> impact communities through <em>${t.sportLower}.</em></h2>
    <p class="tn-serif" data-anim="fade">This is ${t.name}.</p>
    <a class="tn-btn ghost" data-anim="fade">Learn More<i></i></a>
  </div>
  <div class="tn-collage">
    <div class="tn-cl a hz"><div class="ph" style="${t.bg(5)}"></div></div>
    <div class="tn-cl txt" data-anim="fade"><p><b>${t.name}</b> builds players the right way: skill work every week, honest feedback from coaches, and teammates who push each other. It shows up on game day.</p></div>
    <div class="tn-cl b hz"><div class="ph" style="${t.bg(9)}"></div></div>
    <div class="tn-cl c hz"><div class="ph" style="${t.bg(1)}"></div></div>
    <div class="tn-cl d hz"><div class="ph" style="${t.bg(4)}"></div><span class="tn-est">Est.<br>${r}</span></div>
    <div class="tn-cl e"><div class="tn-vt"><div data-anim="vticker">${`<span>#ThisIs${t.first} &nbsp;\u2022&nbsp; </span>`.repeat(8)}</div></div></div>
    <div class="tn-cl f hz"><div class="ph" style="${t.bg(7)}"></div></div>
    <div class="tn-cl g hz"><div class="ph" style="${t.bg(2)}"></div></div>
  </div>
</section>
<section class="tn-camps">
  <span class="tn-ghost" aria-hidden="true">Camps &amp; Programs</span>
  <h2 data-anim="rise">Camps &amp; Programs</h2>
  <p class="tn-sans" data-anim="fade"><b>${t.name}</b> runs programs for every stage, from first-time players to athletes chasing a college roster spot.</p>
  <div class="tn-camp-grid">${n.map((s,e)=>`<a class="tn-camp hz" data-anim="rise"><div class="ph" style="${t.bg(e+1)}"></div><span>${s}</span></a>`).join("")}</div>
</section>
<section class="tn-feat">
  <div class="tn-ft big hz"><div class="ph" style="${t.bg(5)}"></div><div class="tn-ft-in">${t.crestAlt(1,"xs")}<h3>Digital Training</h3><p>Drills and film from your coaches, on your phone, between practices.</p></div>${Y("Training offer &nbsp;\u2022&nbsp; Digital training &nbsp;\u2022&nbsp; ","tn-ft-tick")}</div>
  <div class="tn-ft hz"><div class="ph" style="${t.bg(8)}"></div><div class="tn-ft-in"><h3>Foundation</h3><p>Making a difference in our communities</p></div></div>
  <div class="tn-ft hz"><div class="ph" style="${t.bg(12)}"></div><div class="tn-ft-in"><h3>Club Store</h3><p>Shop gear, get in the game</p></div></div>
</section>
<section class="tn-social">
  <div class="tn-social-txt" data-anim="left"><small>Social Wall</small><h2>Follow our journey</h2><p>Game days, commitments and behind-the-scenes from ${t.name}. Tag us @${t.handle}.</p></div>
  <div class="tn-posts">${i.map(([s,e],l)=>`<div class="tn-post ${e}" data-anim="zoom"><div class="ph" style="${t.bg(l+6)}"></div><b>${s}</b></div>`).join("")}</div>
</section>
<footer class="tn-foot">
  <div class="tn-foot-crest">${t.crest("md")}<span>${t.name}</span></div>
  <div class="tn-foot-cols">
    <div><h5>Locations</h5><ul class="tn-dots">${q.slice(0,8).map(s=>`<li>${s}</li>`).join("")}</ul></div>
    <div><h5>${t.first} links</h5><a>Programs</a><a>Teams</a><a>Calendar</a><a>Alumni</a></div>
    <div><h5>Partners</h5><span class="spon"><b>Sponsor</b><small>Logo</small></span></div>
    <div><h5>Connect</h5><p><b>Mailing address:</b> ${t.name}, P.O. Box 1000</p><p><b>Email:</b> info@${t.handle}.com</p></div>
  </div>
  <div class="tn-foot-bar"><span>FAQ &nbsp;\u2022&nbsp; Refunds &nbsp;\u2022&nbsp; Privacy &nbsp;\u2022&nbsp; Contact &nbsp;\u2022&nbsp; Careers</span>${E()}</div>
  <div class="tn-foot-legal"><span>&copy; ${t.name}</span>${O}</div>
</footer>`)}var Jt={nevada:$t,bolts:xt,fountain:Ct,tph:At,tnba:Mt},Ge={nevada:{label:"Showcase",blurb:"Bright and photo-first, built for clubs with lots of programs"},bolts:{label:"Elite",blurb:"Clean and athletic, built around programs, commits and alumni"},fountain:{label:"Classic",blurb:"Traditional club feel with your crest front and center"},tph:{label:"Academy",blurb:"Wide type and your mission up front"},tnba:{label:"Editorial",blurb:"Black and white, magazine-style, all attitude"}};function Tt(a){let t=Q(a);return Jt[t.style](t)}var nt=()=>typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,Qt=["rise","fade","left","right","zoom","draw","slide","count"];function qt(a){let t=Number(a.dataset.to||0),o=a.dataset.suffix||"",n=Number(a.dataset.dec||0),r=l=>l.toLocaleString("en-US",{minimumFractionDigits:n,maximumFractionDigits:n})+o;if(nt()){a.textContent=r(t);return}let i=performance.now(),s=1600,e=l=>{let f=Math.min(1,(l-i)/s),b=t*(1-(1-f)**3);a.textContent=r(n?b:Math.round(b)),f<1&&requestAnimationFrame(e)};a.textContent=r(0),requestAnimationFrame(e)}function Kt(a){let t=[...a.children].filter(r=>r.tagName==="I");if(t.length<2)return()=>{};let o=Math.max(0,t.findIndex(r=>r.classList.contains("on"))),n=setInterval(()=>{t[o].classList.remove("on"),o=(o+1)%t.length,t[o].classList.add("on")},Number(a.dataset.every||5e3));return()=>clearInterval(n)}function Xt(a){let t=a.querySelector(".trk");if(!t)return()=>{};let o=()=>{let s=typeof getComputedStyle=="function"?parseFloat(getComputedStyle(a).getPropertyValue("--per")):NaN;return Number.isFinite(s)&&s>0?s:Number(a.dataset.per||1)},n=[...a.querySelectorAll("nav > b")],r=s=>{a.dataset.i=String(s),t.style.transform=`translateX(${-(100/o())*s}%)`,n.forEach((e,l)=>e.classList.toggle("on",l===s%Math.max(1,n.length)))};if(a.dataset.i="0",t.children.length<2)return()=>{};let i=setInterval(()=>{let s=Math.max(1,t.children.length-Math.round(o())+1);r((Number(a.dataset.i)+1)%s)},Number(a.dataset.every||4e3));return()=>clearInterval(i)}function Zt(a){if(nt())return()=>{};a.querySelectorAll('[data-anim="kenburns"],[data-anim="ticker"],[data-anim="vticker"]').forEach(o=>o.classList.add("is-in"));let t=[...[...a.querySelectorAll('[data-anim="slideshow"]')].map(Kt),...[...a.querySelectorAll('[data-anim="carousel"]')].map(Xt)];return()=>t.forEach(o=>o())}function Ye(a,t=null){let o=Zt(a),n=[...a.querySelectorAll("[data-anim]")].filter(e=>Qt.includes(e.dataset.anim));if(nt())return n.forEach(e=>e.classList.add("is-in")),o;n.forEach(e=>{e.classList.remove("is-in"),e.dataset.anim==="count"&&(e.textContent="0"+(e.dataset.suffix||""))});let r=null,i=0;n.forEach(e=>{e.parentElement!==r&&(r=e.parentElement,i=0),e.style.setProperty("--d",`${Math.min(i,6)*90}ms`),i+=1});let s=new IntersectionObserver(e=>{e.forEach(l=>{if(!l.isIntersecting)return;let f=l.target;f.classList.add("is-in"),f.dataset.anim==="count"&&qt(f),s.unobserve(f)})},{root:t,threshold:.12});return a.offsetHeight,n.forEach(e=>s.observe(e)),()=>{s.disconnect(),o()}}var V=function(a,t){let r=a,i=X[t],s=null,e=0,l=null,f=[],b={},v=function(d,u){e=r*4+17,s=(function(c){let h=new Array(c);for(let p=0;p<c;p+=1){h[p]=new Array(c);for(let g=0;g<c;g+=1)h[p][g]=null}return h})(e),m(0,0),m(e-7,0),m(0,e-7),T(),D(),I(d,u),r>=7&&S(d),l==null&&(l=Rt(r,i,f)),R(l,u)},m=function(d,u){for(let c=-1;c<=7;c+=1)if(!(d+c<=-1||e<=d+c))for(let h=-1;h<=7;h+=1)u+h<=-1||e<=u+h||(0<=c&&c<=6&&(h==0||h==6)||0<=h&&h<=6&&(c==0||c==6)||2<=c&&c<=4&&2<=h&&h<=4?s[d+c][u+h]=!0:s[d+c][u+h]=!1)},$=function(){let d=0,u=0;for(let c=0;c<8;c+=1){v(!0,c);let h=H.getLostPoint(b);(c==0||d>h)&&(d=h,u=c)}return u},D=function(){for(let d=8;d<e-8;d+=1)s[d][6]==null&&(s[d][6]=d%2==0);for(let d=8;d<e-8;d+=1)s[6][d]==null&&(s[6][d]=d%2==0)},T=function(){let d=H.getPatternPosition(r);for(let u=0;u<d.length;u+=1)for(let c=0;c<d.length;c+=1){let h=d[u],p=d[c];if(s[h][p]==null)for(let g=-2;g<=2;g+=1)for(let y=-2;y<=2;y+=1)g==-2||g==2||y==-2||y==2||g==0&&y==0?s[h+g][p+y]=!0:s[h+g][p+y]=!1}},S=function(d){let u=H.getBCHTypeNumber(r);for(let c=0;c<18;c+=1){let h=!d&&(u>>c&1)==1;s[Math.floor(c/3)][c%3+e-8-3]=h}for(let c=0;c<18;c+=1){let h=!d&&(u>>c&1)==1;s[c%3+e-8-3][Math.floor(c/3)]=h}},I=function(d,u){let c=i<<3|u,h=H.getBCHTypeInfo(c);for(let p=0;p<15;p+=1){let g=!d&&(h>>p&1)==1;p<6?s[p][8]=g:p<8?s[p+1][8]=g:s[e-15+p][8]=g}for(let p=0;p<15;p+=1){let g=!d&&(h>>p&1)==1;p<8?s[8][e-p-1]=g:p<9?s[8][15-p-1+1]=g:s[8][15-p-1]=g}s[e-8][8]=!d},R=function(d,u){let c=-1,h=e-1,p=7,g=0,y=H.getMaskFunction(u);for(let k=e-1;k>0;k-=2)for(k==6&&(k-=1);;){for(let C=0;C<2;C+=1)if(s[h][k-C]==null){let M=!1;g<d.length&&(M=(d[g]>>>p&1)==1),y(h,k-C)&&(M=!M),s[h][k-C]=M,p-=1,p==-1&&(g+=1,p=7)}if(h+=c,h<0||e<=h){h-=c,c=-c;break}}},_t=function(d,u){let c=0,h=0,p=0,g=new Array(u.length),y=new Array(u.length);for(let w=0;w<u.length;w+=1){let A=u[w].dataCount,P=u[w].totalCount-A;h=Math.max(h,A),p=Math.max(p,P),g[w]=new Array(A);for(let z=0;z<g[w].length;z+=1)g[w][z]=255&d.getBuffer()[z+c];c+=A;let st=H.getErrorCorrectPolynomial(P),rt=Z(g[w],st.getLength()-1).mod(st);y[w]=new Array(st.getLength()-1);for(let z=0;z<y[w].length;z+=1){let it=z+rt.getLength()-y[w].length;y[w][z]=it>=0?rt.getAt(it):0}}let k=0;for(let w=0;w<u.length;w+=1)k+=u[w].totalCount;let C=new Array(k),M=0;for(let w=0;w<h;w+=1)for(let A=0;A<u.length;A+=1)w<g[A].length&&(C[M]=g[A][w],M+=1);for(let w=0;w<p;w+=1)for(let A=0;A<u.length;A+=1)w<y[A].length&&(C[M]=y[A][w],M+=1);return C},Rt=function(d,u,c){let h=Bt.getRSBlocks(d,u),p=Lt();for(let y=0;y<c.length;y+=1){let k=c[y];p.put(k.getMode(),4),p.put(k.getLength(),H.getLengthInBits(k.getMode(),d)),k.write(p)}let g=0;for(let y=0;y<h.length;y+=1)g+=h[y].dataCount;if(p.getLengthInBits()>g*8)throw"code length overflow. ("+p.getLengthInBits()+">"+g*8+")";for(p.getLengthInBits()+4<=g*8&&p.put(0,4);p.getLengthInBits()%8!=0;)p.putBit(!1);for(;!(p.getLengthInBits()>=g*8||(p.put(236,8),p.getLengthInBits()>=g*8));)p.put(17,8);return _t(p,h)};b.addData=function(d,u){u=u||"Byte";let c=null;switch(u){case"Numeric":c=te(d);break;case"Alphanumeric":c=ee(d);break;case"Byte":c=se(d);break;case"Kanji":c=ae(d);break;default:throw"mode:"+u}f.push(c),l=null},b.isDark=function(d,u){if(d<0||e<=d||u<0||e<=u)throw d+","+u;return s[d][u]},b.getModuleCount=function(){return e},b.make=function(){if(r<1){let d=1;for(;d<40;d++){let u=Bt.getRSBlocks(d,i),c=Lt();for(let p=0;p<f.length;p++){let g=f[p];c.put(g.getMode(),4),c.put(g.getLength(),H.getLengthInBits(g.getMode(),d)),g.write(c)}let h=0;for(let p=0;p<u.length;p++)h+=u[p].dataCount;if(c.getLengthInBits()<=h*8)break}r=d}v(!1,$())},b.createTableTag=function(d,u){d=d||2,u=typeof u>"u"?d*4:u;let c="";c+='<table style="',c+=" border-width: 0px; border-style: none;",c+=" border-collapse: collapse;",c+=" padding: 0px; margin: "+u+"px;",c+='">',c+="<tbody>";for(let h=0;h<b.getModuleCount();h+=1){c+="<tr>";for(let p=0;p<b.getModuleCount();p+=1)c+='<td style="',c+=" border-width: 0px; border-style: none;",c+=" border-collapse: collapse;",c+=" padding: 0px; margin: 0px;",c+=" width: "+d+"px;",c+=" height: "+d+"px;",c+=" background-color: ",c+=b.isDark(h,p)?"#000000":"#ffffff",c+=";",c+='"/>';c+="</tr>"}return c+="</tbody>",c+="</table>",c},b.createSvgTag=function(d,u,c,h){let p={};typeof arguments[0]=="object"&&(p=arguments[0],d=p.cellSize,u=p.margin,c=p.alt,h=p.title),d=d||2,u=typeof u>"u"?d*4:u,c=typeof c=="string"?{text:c}:c||{},c.text=c.text||null,c.id=c.text?c.id||"qrcode-description":null,h=typeof h=="string"?{text:h}:h||{},h.text=h.text||null,h.id=h.text?h.id||"qrcode-title":null;let g=b.getModuleCount()*d+u*2,y,k,C,M,w="",A;for(A="l"+d+",0 0,"+d+" -"+d+",0 0,-"+d+"z ",w+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',w+=p.scalable?"":' width="'+g+'px" height="'+g+'px"',w+=' viewBox="0 0 '+g+" "+g+'" ',w+=' preserveAspectRatio="xMinYMin meet"',w+=h.text||c.text?' role="img" aria-labelledby="'+W([h.id,c.id].join(" ").trim())+'"':"",w+=">",w+=h.text?'<title id="'+W(h.id)+'">'+W(h.text)+"</title>":"",w+=c.text?'<description id="'+W(c.id)+'">'+W(c.text)+"</description>":"",w+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',w+='<path d="',C=0;C<b.getModuleCount();C+=1)for(M=C*d+u,y=0;y<b.getModuleCount();y+=1)b.isDark(C,y)&&(k=y*d+u,w+="M"+k+","+M+A);return w+='" stroke="transparent" fill="black"/>',w+="</svg>",w},b.createDataURL=function(d,u){d=d||2,u=typeof u>"u"?d*4:u;let c=b.getModuleCount()*d+u*2,h=u,p=c-u;return ie(c,c,function(g,y){if(h<=g&&g<p&&h<=y&&y<p){let k=Math.floor((g-h)/d),C=Math.floor((y-h)/d);return b.isDark(C,k)?0:1}else return 1})},b.createImgTag=function(d,u,c){d=d||2,u=typeof u>"u"?d*4:u;let h=b.getModuleCount()*d+u*2,p="";return p+="<img",p+=' src="',p+=b.createDataURL(d,u),p+='"',p+=' width="',p+=h,p+='"',p+=' height="',p+=h,p+='"',c&&(p+=' alt="',p+=W(c),p+='"'),p+="/>",p};let W=function(d){let u="";for(let c=0;c<d.length;c+=1){let h=d.charAt(c);switch(h){case"<":u+="&lt;";break;case">":u+="&gt;";break;case"&":u+="&amp;";break;case'"':u+="&quot;";break;default:u+=h;break}}return u},Nt=function(d){d=typeof d>"u"?2:d;let c=b.getModuleCount()*1+d*2,h=d,p=c-d,g,y,k,C,M,w={"\u2588\u2588":"\u2588","\u2588 ":"\u2580"," \u2588":"\u2584","  ":" "},A={"\u2588\u2588":"\u2580","\u2588 ":"\u2580"," \u2588":" ","  ":" "},P="";for(g=0;g<c;g+=2){for(k=Math.floor((g-h)/1),C=Math.floor((g+1-h)/1),y=0;y<c;y+=1)M="\u2588",h<=y&&y<p&&h<=g&&g<p&&b.isDark(k,Math.floor((y-h)/1))&&(M=" "),h<=y&&y<p&&h<=g+1&&g+1<p&&b.isDark(C,Math.floor((y-h)/1))?M+=" ":M+="\u2588",P+=d<1&&g+1>=p?A[M]:w[M];P+=`
`}return c%2&&d>0?P.substring(0,P.length-c-1)+Array(c+1).join("\u2580"):P.substring(0,P.length-1)};return b.createASCII=function(d,u){if(d=d||1,d<2)return Nt(u);d-=1,u=typeof u>"u"?d*2:u;let c=b.getModuleCount()*d+u*2,h=u,p=c-u,g,y,k,C,M=Array(d+1).join("\u2588\u2588"),w=Array(d+1).join("  "),A="",P="";for(g=0;g<c;g+=1){for(k=Math.floor((g-h)/d),P="",y=0;y<c;y+=1)C=1,h<=y&&y<p&&h<=g&&g<p&&b.isDark(k,Math.floor((y-h)/d))&&(C=0),P+=C?M:w;for(k=0;k<d;k+=1)A+=P+`
`}return A.substring(0,A.length-1)},b.renderTo2dContext=function(d,u){u=u||2;let c=b.getModuleCount();for(let h=0;h<c;h++)for(let p=0;p<c;p++)d.fillStyle=b.isDark(h,p)?"black":"white",d.fillRect(p*u,h*u,u,u)},b};V.stringToBytes=function(a){let t=[];for(let o=0;o<a.length;o+=1){let n=a.charCodeAt(o);t.push(n&255)}return t};V.createStringToBytes=function(a,t){let o=(function(){let r=oe(a),i=function(){let l=r.read();if(l==-1)throw"eof";return l},s=0,e={};for(;;){let l=r.read();if(l==-1)break;let f=i(),b=i(),v=i(),m=String.fromCharCode(l<<8|f),$=b<<8|v;e[m]=$,s+=1}if(s!=t)throw s+" != "+t;return e})(),n=63;return function(r){let i=[];for(let s=0;s<r.length;s+=1){let e=r.charCodeAt(s);if(e<128)i.push(e);else{let l=o[r.charAt(s)];typeof l=="number"?(l&255)==l?i.push(l):(i.push(l>>>8),i.push(l&255)):i.push(n)}}return i}};var B={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},X={L:1,M:0,Q:3,H:2},U={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},H=(function(){let a=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],t=1335,o=7973,n=21522,r={},i=function(s){let e=0;for(;s!=0;)e+=1,s>>>=1;return e};return r.getBCHTypeInfo=function(s){let e=s<<10;for(;i(e)-i(t)>=0;)e^=t<<i(e)-i(t);return(s<<10|e)^n},r.getBCHTypeNumber=function(s){let e=s<<12;for(;i(e)-i(o)>=0;)e^=o<<i(e)-i(o);return s<<12|e},r.getPatternPosition=function(s){return a[s-1]},r.getMaskFunction=function(s){switch(s){case U.PATTERN000:return function(e,l){return(e+l)%2==0};case U.PATTERN001:return function(e,l){return e%2==0};case U.PATTERN010:return function(e,l){return l%3==0};case U.PATTERN011:return function(e,l){return(e+l)%3==0};case U.PATTERN100:return function(e,l){return(Math.floor(e/2)+Math.floor(l/3))%2==0};case U.PATTERN101:return function(e,l){return e*l%2+e*l%3==0};case U.PATTERN110:return function(e,l){return(e*l%2+e*l%3)%2==0};case U.PATTERN111:return function(e,l){return(e*l%3+(e+l)%2)%2==0};default:throw"bad maskPattern:"+s}},r.getErrorCorrectPolynomial=function(s){let e=Z([1],0);for(let l=0;l<s;l+=1)e=e.multiply(Z([1,G.gexp(l)],0));return e},r.getLengthInBits=function(s,e){if(1<=e&&e<10)switch(s){case B.MODE_NUMBER:return 10;case B.MODE_ALPHA_NUM:return 9;case B.MODE_8BIT_BYTE:return 8;case B.MODE_KANJI:return 8;default:throw"mode:"+s}else if(e<27)switch(s){case B.MODE_NUMBER:return 12;case B.MODE_ALPHA_NUM:return 11;case B.MODE_8BIT_BYTE:return 16;case B.MODE_KANJI:return 10;default:throw"mode:"+s}else if(e<41)switch(s){case B.MODE_NUMBER:return 14;case B.MODE_ALPHA_NUM:return 13;case B.MODE_8BIT_BYTE:return 16;case B.MODE_KANJI:return 12;default:throw"mode:"+s}else throw"type:"+e},r.getLostPoint=function(s){let e=s.getModuleCount(),l=0;for(let v=0;v<e;v+=1)for(let m=0;m<e;m+=1){let $=0,D=s.isDark(v,m);for(let T=-1;T<=1;T+=1)if(!(v+T<0||e<=v+T))for(let S=-1;S<=1;S+=1)m+S<0||e<=m+S||T==0&&S==0||D==s.isDark(v+T,m+S)&&($+=1);$>5&&(l+=3+$-5)}for(let v=0;v<e-1;v+=1)for(let m=0;m<e-1;m+=1){let $=0;s.isDark(v,m)&&($+=1),s.isDark(v+1,m)&&($+=1),s.isDark(v,m+1)&&($+=1),s.isDark(v+1,m+1)&&($+=1),($==0||$==4)&&(l+=3)}for(let v=0;v<e;v+=1)for(let m=0;m<e-6;m+=1)s.isDark(v,m)&&!s.isDark(v,m+1)&&s.isDark(v,m+2)&&s.isDark(v,m+3)&&s.isDark(v,m+4)&&!s.isDark(v,m+5)&&s.isDark(v,m+6)&&(l+=40);for(let v=0;v<e;v+=1)for(let m=0;m<e-6;m+=1)s.isDark(m,v)&&!s.isDark(m+1,v)&&s.isDark(m+2,v)&&s.isDark(m+3,v)&&s.isDark(m+4,v)&&!s.isDark(m+5,v)&&s.isDark(m+6,v)&&(l+=40);let f=0;for(let v=0;v<e;v+=1)for(let m=0;m<e;m+=1)s.isDark(m,v)&&(f+=1);let b=Math.abs(100*f/e/e-50)/5;return l+=b*10,l},r})(),G=(function(){let a=new Array(256),t=new Array(256);for(let n=0;n<8;n+=1)a[n]=1<<n;for(let n=8;n<256;n+=1)a[n]=a[n-4]^a[n-5]^a[n-6]^a[n-8];for(let n=0;n<255;n+=1)t[a[n]]=n;let o={};return o.glog=function(n){if(n<1)throw"glog("+n+")";return t[n]},o.gexp=function(n){for(;n<0;)n+=255;for(;n>=256;)n-=255;return a[n]},o})(),Z=function(a,t){if(typeof a.length>"u")throw a.length+"/"+t;let o=(function(){let r=0;for(;r<a.length&&a[r]==0;)r+=1;let i=new Array(a.length-r+t);for(let s=0;s<a.length-r;s+=1)i[s]=a[s+r];return i})(),n={};return n.getAt=function(r){return o[r]},n.getLength=function(){return o.length},n.multiply=function(r){let i=new Array(n.getLength()+r.getLength()-1);for(let s=0;s<n.getLength();s+=1)for(let e=0;e<r.getLength();e+=1)i[s+e]^=G.gexp(G.glog(n.getAt(s))+G.glog(r.getAt(e)));return Z(i,0)},n.mod=function(r){if(n.getLength()-r.getLength()<0)return n;let i=G.glog(n.getAt(0))-G.glog(r.getAt(0)),s=new Array(n.getLength());for(let e=0;e<n.getLength();e+=1)s[e]=n.getAt(e);for(let e=0;e<r.getLength();e+=1)s[e]^=G.gexp(G.glog(r.getAt(e))+i);return Z(s,0).mod(r)},n},Bt=(function(){let a=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],t=function(r,i){let s={};return s.totalCount=r,s.dataCount=i,s},o={},n=function(r,i){switch(i){case X.L:return a[(r-1)*4+0];case X.M:return a[(r-1)*4+1];case X.Q:return a[(r-1)*4+2];case X.H:return a[(r-1)*4+3];default:return}};return o.getRSBlocks=function(r,i){let s=n(r,i);if(typeof s>"u")throw"bad rs block @ typeNumber:"+r+"/errorCorrectionLevel:"+i;let e=s.length/3,l=[];for(let f=0;f<e;f+=1){let b=s[f*3+0],v=s[f*3+1],m=s[f*3+2];for(let $=0;$<b;$+=1)l.push(t(v,m))}return l},o})(),Lt=function(){let a=[],t=0,o={};return o.getBuffer=function(){return a},o.getAt=function(n){let r=Math.floor(n/8);return(a[r]>>>7-n%8&1)==1},o.put=function(n,r){for(let i=0;i<r;i+=1)o.putBit((n>>>r-i-1&1)==1)},o.getLengthInBits=function(){return t},o.putBit=function(n){let r=Math.floor(t/8);a.length<=r&&a.push(0),n&&(a[r]|=128>>>t%8),t+=1},o},te=function(a){let t=B.MODE_NUMBER,o=a,n={};n.getMode=function(){return t},n.getLength=function(s){return o.length},n.write=function(s){let e=o,l=0;for(;l+2<e.length;)s.put(r(e.substring(l,l+3)),10),l+=3;l<e.length&&(e.length-l==1?s.put(r(e.substring(l,l+1)),4):e.length-l==2&&s.put(r(e.substring(l,l+2)),7))};let r=function(s){let e=0;for(let l=0;l<s.length;l+=1)e=e*10+i(s.charAt(l));return e},i=function(s){if("0"<=s&&s<="9")return s.charCodeAt(0)-48;throw"illegal char :"+s};return n},ee=function(a){let t=B.MODE_ALPHA_NUM,o=a,n={};n.getMode=function(){return t},n.getLength=function(i){return o.length},n.write=function(i){let s=o,e=0;for(;e+1<s.length;)i.put(r(s.charAt(e))*45+r(s.charAt(e+1)),11),e+=2;e<s.length&&i.put(r(s.charAt(e)),6)};let r=function(i){if("0"<=i&&i<="9")return i.charCodeAt(0)-48;if("A"<=i&&i<="Z")return i.charCodeAt(0)-65+10;switch(i){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+i}};return n},se=function(a){let t=B.MODE_8BIT_BYTE,o=a,n=V.stringToBytes(a),r={};return r.getMode=function(){return t},r.getLength=function(i){return n.length},r.write=function(i){for(let s=0;s<n.length;s+=1)i.put(n[s],8)},r},ae=function(a){let t=B.MODE_KANJI,o=a,n=V.stringToBytes;(function(s,e){let l=n(s);if(l.length!=2||(l[0]<<8|l[1])!=e)throw"sjis not supported."})("\u53CB",38726);let r=n(a),i={};return i.getMode=function(){return t},i.getLength=function(s){return~~(r.length/2)},i.write=function(s){let e=r,l=0;for(;l+1<e.length;){let f=(255&e[l])<<8|255&e[l+1];if(33088<=f&&f<=40956)f-=33088;else if(57408<=f&&f<=60351)f-=49472;else throw"illegal char at "+(l+1)+"/"+f;f=(f>>>8&255)*192+(f&255),s.put(f,13),l+=2}if(l<e.length)throw"illegal char at "+(l+1)},i},St=function(){let a=[],t={};return t.writeByte=function(o){a.push(o&255)},t.writeShort=function(o){t.writeByte(o),t.writeByte(o>>>8)},t.writeBytes=function(o,n,r){n=n||0,r=r||o.length;for(let i=0;i<r;i+=1)t.writeByte(o[i+n])},t.writeString=function(o){for(let n=0;n<o.length;n+=1)t.writeByte(o.charCodeAt(n))},t.toByteArray=function(){return a},t.toString=function(){let o="";o+="[";for(let n=0;n<a.length;n+=1)n>0&&(o+=","),o+=a[n];return o+="]",o},t},ne=function(){let a=0,t=0,o=0,n="",r={},i=function(e){n+=String.fromCharCode(s(e&63))},s=function(e){if(e<0)throw"n:"+e;if(e<26)return 65+e;if(e<52)return 97+(e-26);if(e<62)return 48+(e-52);if(e==62)return 43;if(e==63)return 47;throw"n:"+e};return r.writeByte=function(e){for(a=a<<8|e&255,t+=8,o+=1;t>=6;)i(a>>>t-6),t-=6},r.flush=function(){if(t>0&&(i(a<<6-t),a=0,t=0),o%3!=0){let e=3-o%3;for(let l=0;l<e;l+=1)n+="="}},r.toString=function(){return n},r},oe=function(a){let t=a,o=0,n=0,r=0,i={};i.read=function(){for(;r<8;){if(o>=t.length){if(r==0)return-1;throw"unexpected end of file./"+r}let l=t.charAt(o);if(o+=1,l=="=")return r=0,-1;if(l.match(/^\s$/))continue;n=n<<6|s(l.charCodeAt(0)),r+=6}let e=n>>>r-8&255;return r-=8,e};let s=function(e){if(65<=e&&e<=90)return e-65;if(97<=e&&e<=122)return e-97+26;if(48<=e&&e<=57)return e-48+52;if(e==43)return 62;if(e==47)return 63;throw"c:"+e};return i},re=function(a,t){let o=a,n=t,r=new Array(a*t),i={};i.setPixel=function(f,b,v){r[b*o+f]=v},i.write=function(f){f.writeString("GIF87a"),f.writeShort(o),f.writeShort(n),f.writeByte(128),f.writeByte(0),f.writeByte(0),f.writeByte(0),f.writeByte(0),f.writeByte(0),f.writeByte(255),f.writeByte(255),f.writeByte(255),f.writeString(","),f.writeShort(0),f.writeShort(0),f.writeShort(o),f.writeShort(n),f.writeByte(0);let b=2,v=e(b);f.writeByte(b);let m=0;for(;v.length-m>255;)f.writeByte(255),f.writeBytes(v,m,255),m+=255;f.writeByte(v.length-m),f.writeBytes(v,m,v.length-m),f.writeByte(0),f.writeString(";")};let s=function(f){let b=f,v=0,m=0,$={};return $.write=function(D,T){if(D>>>T)throw"length over";for(;v+T>=8;)b.writeByte(255&(D<<v|m)),T-=8-v,D>>>=8-v,m=0,v=0;m=D<<v|m,v=v+T},$.flush=function(){v>0&&b.writeByte(m)},$},e=function(f){let b=1<<f,v=(1<<f)+1,m=f+1,$=l();for(let R=0;R<b;R+=1)$.add(String.fromCharCode(R));$.add(String.fromCharCode(b)),$.add(String.fromCharCode(v));let D=St(),T=s(D);T.write(b,m);let S=0,I=String.fromCharCode(r[S]);for(S+=1;S<r.length;){let R=String.fromCharCode(r[S]);S+=1,$.contains(I+R)?I=I+R:(T.write($.indexOf(I),m),$.size()<4095&&($.size()==1<<m&&(m+=1),$.add(I+R)),I=R)}return T.write($.indexOf(I),m),T.write(v,m),T.flush(),D.toByteArray()},l=function(){let f={},b=0,v={};return v.add=function(m){if(v.contains(m))throw"dup key:"+m;f[m]=b,b+=1},v.size=function(){return b},v.indexOf=function(m){return f[m]},v.contains=function(m){return typeof f[m]<"u"},v};return i},ie=function(a,t,o){let n=re(a,t);for(let e=0;e<t;e+=1)for(let l=0;l<a;l+=1)n.setPixel(l,e,o(l,e));let r=St();n.write(r);let i=ne(),s=r.toByteArray();for(let e=0;e<s.length;e+=1)i.writeByte(s[e]);return i.flush(),"data:image/gif;base64,"+i},Pt=V,Je=V.stringToBytes;var ot=["style","name","est","sport","primary","secondary","crest"];function ce(a){let t=new TextEncoder().encode(a),o="";return t.forEach(n=>{o+=String.fromCharCode(n)}),btoa(o).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function le(a){let t=a.replace(/-/g,"+").replace(/_/g,"/"),o=atob(t+"=".repeat((4-t.length%4)%4));return new TextDecoder().decode(Uint8Array.from(o,n=>n.charCodeAt(0)))}function Et(a){let t=Q(a);return ce(JSON.stringify(ot.map(o=>t[o])))}function Dt(a){if(!a||typeof a!="string")return null;try{let t=JSON.parse(le(a));return!Array.isArray(t)||t.length!==ot.length?null:Q(Object.fromEntries(ot.map((o,n)=>[o,t[n]])))}catch{return null}}var ss=(a,t=location.origin)=>`${t}/view.html#d=${Et(a)}`;function as(a){let t=Pt(0,"M");return t.addData(a),t.make(),t.createSvgTag({cellSize:4,margin:2,scalable:!0})}var de=a=>`<div class="vw-bar"><img src="/assets/brand/logo-white.svg" alt="LeagueApps" width="120" height="29"><p>${a?`${a}, built at AVCA with the Design Shop`:"Built with the Design Shop by LeagueApps"}</p><a class="btn go" href="/?mode=phone">Build your own</a></div>`;function ns(a){let t=/[#&]d=([A-Za-z0-9_-]+)/.exec(a||""),o=t?Dt(t[1]):null;return!o||!o.name?`<main class="vw-empty"><img src="/assets/brand/logo-white.svg" alt="LeagueApps" width="180" height="43"><h1>This site link didn't come through.</h1><p>Build your club's site in about a minute and we'll send you a fresh link.</p><a class="btn go" href="/?mode=phone">Build your own</a></main>`:`<div class="vw-site">${Tt(o)}</div>${de(_(o.name))}`}export{Ft as a,Ot as b,J as c,Q as d,_ as e,fe as f,be as g,at as h,we as i,$e as j,yt as k,Ge as l,Tt as m,Zt as n,Ye as o,Et as p,ss as q,as as r,ns as s};
