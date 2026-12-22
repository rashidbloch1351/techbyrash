// Header state on scroll
var header = document.getElementById('siteHeader');
function onScroll(){ header.classList.toggle('scrolled', window.scrollY > 24); }
window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

// Mobile menu
var burger = document.getElementById('burger');
var menu = document.getElementById('mobileMenu');
var mmToggle = document.getElementById('mmServicesToggle');
var mmSub = document.getElementById('mmServicesSub');
function closeMenu(){
  menu.classList.remove('open'); burger.classList.remove('open');
  header.classList.remove('menu-open');
  burger.setAttribute('aria-expanded','false');
  burger.setAttribute('aria-label','Open menu');
  mmSub.classList.remove('open');
  mmToggle.setAttribute('aria-expanded','false');
}
burger.addEventListener('click', function(){
  var open = menu.classList.toggle('open');
  burger.classList.toggle('open', open);
  header.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if(!open){ mmSub.classList.remove('open'); mmToggle.setAttribute('aria-expanded','false'); }
});
mmToggle.addEventListener('click', function(){
  var open = mmSub.classList.toggle('open');
  mmToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});
menu.querySelectorAll('a').forEach(function(a){
  a.addEventListener('click', closeMenu);
});

// Desktop Services dropdown: close after picking a service or pressing Escape
var servicesDrop = document.getElementById('servicesDrop');
servicesDrop.querySelectorAll('.drop a').forEach(function(a){
  a.addEventListener('click', function(){
    servicesDrop.classList.add('suppress');
    if(document.activeElement) document.activeElement.blur();
  });
});
servicesDrop.addEventListener('mouseleave', function(){
  servicesDrop.classList.remove('suppress');
});
servicesDrop.addEventListener('mouseenter', function(){
  servicesDrop.classList.remove('suppress');
});
servicesDrop.addEventListener('focusin', function(){
  servicesDrop.classList.remove('suppress');
});
document.addEventListener('keydown', function(e){
  if(e.key === 'Escape'){
    servicesDrop.classList.add('suppress');
    if(servicesDrop.contains(document.activeElement)) document.activeElement.blur();
    if(menu.classList.contains('open')) closeMenu();
  }
});

// Reveal on scroll (staggered via data-delay)
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(e){
    if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, {threshold:.12, rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

// Marquee: duplicate track for a seamless loop
var track = document.getElementById('marqueeTrack');
if(track) track.innerHTML += track.innerHTML;

// Video category filters
var chips = document.querySelectorAll('.chip');
var cards = document.querySelectorAll('#videoGrid .vcard');
chips.forEach(function(chip){
  chip.addEventListener('click', function(){
    chips.forEach(function(c){ c.classList.remove('active'); });
    chip.classList.add('active');
    var f = chip.getAttribute('data-filter');
    cards.forEach(function(card){
      var cats = (card.getAttribute('data-cat') || '').split(' ');
      var show = f === 'all' || cats.indexOf(f) !== -1;
      card.classList.toggle('hide', !show);
      if(show){ card.classList.add('in'); }
    });
  });
});

// Google reviews slider: 3 visible, auto-advances every 5 seconds
(function(){
  var slider = document.getElementById('grSlider');
  var track = document.getElementById('grTrack');
  var dotsBox = document.getElementById('grDots');
  if(!slider || !track) return;
  var cards = track.children;
  var total = cards.length;
  var index = 0;
  var timer = null;
  var paused = false;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function perView(){
    if(window.innerWidth <= 620) return 1;
    if(window.innerWidth <= 1020) return 2;
    return 3;
  }
  function maxIndex(){ return Math.max(0, total - perView()); }

  function buildDots(){
    dotsBox.innerHTML = '';
    for(var i = 0; i <= maxIndex(); i++){
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'gr-dot' + (i === index ? ' active' : '');
      d.setAttribute('aria-label', 'Go to reviews slide ' + (i + 1));
      (function(n){
        d.addEventListener('click', function(){ goTo(n); restart(); });
      })(i);
      dotsBox.appendChild(d);
    }
  }
  function render(){
    if(index > maxIndex()) index = maxIndex();
    if(index < 0) index = 0;
    var step = cards[0].getBoundingClientRect().width + 20;
    track.style.transform = 'translateX(' + (-index * step) + 'px)';
    var dots = dotsBox.children;
    for(var i = 0; i < dots.length; i++){
      dots[i].classList.toggle('active', i === index);
    }
  }
  function goTo(n){
    index = n > maxIndex() ? 0 : (n < 0 ? maxIndex() : n);
    render();
  }
  function next(){ goTo(index + 1); }
  function prev(){ goTo(index - 1); }

  function start(){
    stop();
    if(reduceMotion || paused) return;
    timer = setInterval(next, 5000);
  }
  function stop(){
    if(timer){ clearInterval(timer); timer = null; }
  }
  function restart(){ start(); }

  document.getElementById('grNext').addEventListener('click', function(){ next(); restart(); });
  document.getElementById('grPrev').addEventListener('click', function(){ prev(); restart(); });

  // Pause while the visitor is reading / interacting, resume after
  slider.addEventListener('mouseenter', function(){ paused = true; stop(); });
  slider.addEventListener('mouseleave', function(){ paused = false; start(); });
  slider.addEventListener('focusin', function(){ paused = true; stop(); });
  slider.addEventListener('focusout', function(){
    if(!slider.contains(document.activeElement)){ paused = false; start(); }
  });
  document.addEventListener('visibilitychange', function(){
    if(document.hidden){ stop(); } else if(!paused){ start(); }
  });

  // Touch swipe
  var touchX = null;
  track.addEventListener('touchstart', function(e){
    touchX = e.changedTouches[0].clientX;
    paused = true; stop();
  }, {passive:true});
  track.addEventListener('touchend', function(e){
    if(touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if(Math.abs(dx) > 40){ dx < 0 ? next() : prev(); }
    paused = false;
    setTimeout(start, 2500);
  }, {passive:true});

  var resizeTimer;
  window.addEventListener('resize', function(){
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function(){ buildDots(); render(); }, 150);
  });

  // Expand clamped long reviews
  track.querySelectorAll('.gr-readmore').forEach(function(btn){
    btn.addEventListener('click', function(){
      var p = btn.previousElementSibling;
      var open = p.classList.toggle('open');
      btn.textContent = open ? 'Read less' : 'Read more';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  buildDots();
  render();
  start();
})();

// Free audit form -> WhatsApp
var auditFormEl = document.getElementById('auditForm');
if(auditFormEl) auditFormEl.addEventListener('submit', function(ev){
  ev.preventDefault();
  var name = document.getElementById('inName').value.trim();
  var business = document.getElementById('inBusiness').value.trim();
  var link = document.getElementById('inLink').value.trim();
  var service = document.getElementById('inService').value;
  var msg = document.getElementById('inMsg').value.trim();
  var ok = true;
  document.getElementById('f-name').classList.toggle('invalid', !name);
  document.getElementById('f-service').classList.toggle('invalid', !service);
  if(!name){ ok = false; document.getElementById('inName').focus(); }
  else if(!service){ ok = false; document.getElementById('inService').focus(); }
  if(!ok) return;
  var lines = ['Assalam o Alaikum, mujhe Free Audit chahiye.', 'Name: ' + name];
  if(business) lines.push('Business: ' + business);
  if(link) lines.push('Website / Google link: ' + link);
  lines.push('Service: ' + service);
  if(msg) lines.push('Message: ' + msg);
  window.open('https://wa.me/923276434422?text=' + encodeURIComponent(lines.join('\n')), '_blank');
});
['inName','inService'].forEach(function(id){
  document.getElementById(id).addEventListener('input', function(){
    this.closest('.field').classList.remove('invalid');
  });
});

// Live Open/Closed badge — Asia/Karachi, Mon-Sat 9:00 AM-9:00 PM, Sunday closed
(function(){

  function status(now){
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone:'Asia/Karachi', weekday:'short',
      hour:'numeric', minute:'numeric', hourCycle:'h23'
    }).formatToParts(now || new Date());
    var day = '', hour = 0, minute = 0;
    parts.forEach(function(p){
      if(p.type === 'weekday') day = p.value;
      if(p.type === 'hour') hour = parseInt(p.value, 10) % 24;
      if(p.type === 'minute') minute = parseInt(p.value, 10);
    });
    var mins = hour * 60 + minute;
    if(day === 'Sun') return {open:false, text:'Closed \u00B7 Opens Monday 9 AM'};
    if(mins >= 540 && mins < 1260) return {open:true, text:'Open now \u00B7 Closes 9 PM'};
    if(mins < 540) return {open:false, text:'Closed \u00B7 Opens today 9 AM'};
    if(day === 'Sat') return {open:false, text:'Closed \u00B7 Opens Monday 9 AM'};
    return {open:false, text:'Closed \u00B7 Opens tomorrow 9 AM'};
  }
  function update(){
    var st;
    try { st = status(); } catch(e){ return; }
    document.querySelectorAll('.js-open-badge').forEach(function(b){
      b.classList.toggle('is-open', st.open);
      b.classList.toggle('is-closed', !st.open);
      var t = b.querySelector('.ob-text');
      if(t) t.textContent = st.text;
      b.setAttribute('aria-label', st.text + '. Working hours Monday to Saturday, 9 AM to 9 PM Pakistan time.');
    });
  }
  update();
  window.__updateOpenBadges = update;
  setInterval(update, 60000);
})();

document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- service pages (real paths: /services, /services/seo, ...) ---------- */
(function(){
var WA='https://wa.me/923276434422?text=';
var GMB='https://share.google/xsnQyrIDgh2eVqTe3';
var CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
var WAICON='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg>';
var CALLICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>';
var ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
var STAR='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
var ICONS={
 web:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M7 6h.01M10 6h.01M9 21h6"/></svg>',
 seo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 13.5v-3M10.5 13.5v-5M13.5 13.5v-2"/></svg>',
 pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
 ads:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l14-5v12L3 13v-2z"/><path d="M7 13v5a2 2 0 0 0 4 0v-3.5M17 8.5a4 4 0 0 1 0 7"/></svg>',
 yt:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12z"/></svg>',
 check:CHECK
};
function waLink(name){return WA+encodeURIComponent('Hi TechByRash, I need '+name+' services. Please share details.');}

var SERVICES={
'website-design':{
 name:'Website Design', icon:'web', form:'Website Design',
 kw:'website design services in Pakistan',
 kws:['WordPress website design Pakistan','business website design','website design in Dera Ghazi Khan','mobile-friendly website','e-commerce website design','website redesign services'],
 title:'Website Design Services in Pakistan | TechByRash DG Khan',
 desc:'Website design services in Pakistan for small businesses — fast, mobile-friendly WordPress websites with WhatsApp and call buttons. Get a free quote.',
 h1:'Website design services in Pakistan, <em>built to bring enquiries.</em>',
 intro:'Our website design services in Pakistan start with how customers actually behave: they check your website on a phone before they call. We design fast, premium business websites that look trustworthy in seconds — and make WhatsApp, calling and directions one tap away.',
 img:'/assets/img-089cc89ab967.webp',
 alt:'Website design services in Pakistan — premium navy and gold business website shown on laptop and phone',
 cap:'<b>Mobile-first by default.</b> Most Pakistani customers browse on mid-range Android phones, so every page is tested for speed on mobile data first.',
 incH2:'What our WordPress website design in Pakistan <em>includes</em>',
 inc:[
  ['Business & WordPress websites','A complete website for your shop, clinic, agency or service business — built on WordPress so you can update text and photos yourself.'],
  ['Mobile-first, speed-optimized pages','Pages that load quickly on 4G and look clean on every phone size. Slow pages lose customers before they even see your offer.'],
  ['WhatsApp & call buttons built in','Floating WhatsApp and call buttons, click-to-call numbers and a short enquiry form that opens WhatsApp with the message ready.'],
  ['SEO-ready structure','Proper headings, meta titles, clean URLs and internal links from day one, so your new website is ready to rank on Google.'],
  ['E-commerce website design','Online store setup with product pages, categories and checkout — for businesses ready to sell beyond their city.'],
  ['Website redesign services','Already have a website that looks old or loads slowly? We rebuild it properly without losing your existing content and pages.']],
 whoH2:'Who this website design service is for',
 whoLead:'If customers ask for your website and you have nothing good to share, this page is for you.',
 who:['Shops, clinics, salons and local services in Dera Ghazi Khan and across Pakistan','Businesses running only on Facebook or WhatsApp who want a proper home on Google','Owners whose current website is slow, broken on mobile, or impossible to update','New businesses that want to look established from day one'],
 steps:[['Audit & plan','We look at your business, your competitors and what your customers search for, then agree the pages and structure.'],['Design','You see the design direction first — colours, layout and content — before we build the full site.'],['Build','We build every page, connect WhatsApp and call buttons, and set up basic SEO and Google tools.'],['Launch & support','Your website goes live, we test it on real phones, and we show you how to update it yourself.']],
 faqs:[
  ['How much does website design cost in Pakistan?','It depends on the number of pages and features — a simple business website costs far less than an online store. Message us on WhatsApp with your business type and we will share an honest quote after a short free discussion. No hidden charges later.'],
  ['How long does a business website take to build?','Most small business websites are ready within a few weeks once your text and photos are shared. We agree a clear timeline before starting and update you on WhatsApp as each page is completed.'],
  ['Will my website work properly on mobile phones?','Yes. Every website is designed mobile-first and tested on real Android phones, because most of your customers will visit from a phone, not a computer.'],
  ['Can I update the website myself after launch?','Yes. WordPress websites come with an easy dashboard, and we show you how to edit text, photos and pages. If you prefer, we can also maintain it for you.'],
  ['Do you offer website design in Dera Ghazi Khan?','Yes — we are based at University of Education Lahore, Dera Ghazi Khan Campus, and work with businesses in DG Khan and across Pakistan over WhatsApp and calls, Mon–Sat 9 AM–9 PM.']]
},
'seo':{
 name:'SEO', icon:'seo', form:'SEO',
 kw:'SEO services in Pakistan',
 kws:['SEO expert in Pakistan','technical SEO services','on-page SEO services','small business SEO','SEO audit services','SEO services in Dera Ghazi Khan'],
 title:'SEO Services in Pakistan for Small Businesses | TechByRash',
 desc:'SEO services in Pakistan — technical SEO, on-page optimization and quality links that help small businesses rank on Google. Claim your free SEO audit.',
 h1:'SEO services in Pakistan that focus on <em>calls, not just traffic.</em>',
 intro:'Ranking means nothing if the phone does not ring. Our SEO services in Pakistan start with an honest audit, fix what is holding your website back, and target the searches your real customers make.',
 img:'/assets/img-10763c41f10e.webp',
 alt:'SEO services in Pakistan — search analytics dashboard with rising gold graph on a laptop',
 cap:'<b>Honest SEO, no shortcuts.</b> No fake traffic, no spam links — only work that keeps your website safe on Google.',
 incH2:'What our small business SEO services <em>include</em>',
 inc:[
  ['Complete SEO audit','A full check of your website — indexing, speed, mobile issues, broken pages and missing meta tags — with a clear fix list in simple words.'],
  ['Technical SEO services','Crawl and index fixes, sitemap and Search Console setup, speed optimization and schema markup so Google can read your site properly.'],
  ['On-page SEO services','Keyword research for your city and services, then titles, headings, content and internal links optimized page by page.'],
  ['Content & service pages','New service and location pages written around real customer searches — the pages that actually bring enquiries.'],
  ['Quality link building','Relevant, white-hat links from real websites and profiles. No link farms, no automated spam that can get your site penalized.'],
  ['Simple monthly reporting','What we did, how your rankings and calls moved, and what comes next — in plain language you can actually read.']],
 whoH2:'Who this SEO service is for',
 whoLead:'SEO suits businesses whose customers search on Google before buying — which is most of them now.',
 who:['Local services and shops that want to appear when nearby customers search','Businesses with a website that gets visits but no calls or WhatsApp enquiries','Owners who were promised “guaranteed number one” before and got burned','Anyone in Dera Ghazi Khan or across Pakistan who wants steady, honest growth'],
 steps:[['Free SEO audit','We review your website, Google profile and competitors, then tell you honestly what is possible.'],['Keyword & page plan','We pick the searches worth targeting and map them to pages — no chasing vanity keywords.'],['Fix & optimize','Technical fixes, on-page work and new content go live step by step, with updates on WhatsApp.'],['Report & improve','Monthly reporting on rankings, calls and enquiries, then the next round of improvements.']],
 faqs:[
  ['How long do SEO services in Pakistan take to show results?','SEO is not instant. Small fixes can help within weeks, but meaningful ranking movement usually takes a few months of consistent work. Anyone promising overnight rankings is not being honest with you.'],
  ['Do you guarantee first position on Google?','No — and you should be careful with anyone who does. Google decides rankings, not agencies. We guarantee honest work, clear reporting and a plan based on real keyword research.'],
  ['What does an SEO audit include?','We check indexing, speed, mobile usability, meta tags, content gaps, your Google Business Profile and your top competitors — then share a prioritized list of fixes in simple language.'],
  ['Is SEO worth it for a small business?','If your customers search on Google before calling — for a clinic, repair service, shop or agency — yes. One good service page can bring enquiries for years without paying for every click.'],
  ['Do you provide SEO services in Dera Ghazi Khan?','Yes. We are based at University of Education Lahore, Dera Ghazi Khan Campus, and serve DG Khan businesses locally plus clients across Pakistan remotely, Mon–Sat 9 AM–9 PM.']]
},
'local-seo-gmb':{
 name:'Local SEO & Google Business Profile', icon:'pin', form:'Local SEO & Google Business Profile',
 kw:'local SEO services in Pakistan',
 kws:['Google Business Profile optimization','Google Maps ranking','GMB optimization in Pakistan','local SEO in Dera Ghazi Khan','Google reviews management','near me searches'],
 title:'Local SEO & Google Business Profile Pakistan | TechByRash',
 desc:'Local SEO services in Pakistan — Google Business Profile optimization and Google Maps ranking so nearby customers find and call you. Get a free audit.',
 h1:'Local SEO services in Pakistan, so nearby customers <em>find you first.</em>',
 intro:'Our local SEO services in Pakistan help you win the map results Google shows first when someone searches “near me” or your service plus city name. We optimize your Google Business Profile and local presence so your business earns those calls, visits and WhatsApp messages.',
 img:'/assets/img-39a6f33bc1ae.webp',
 alt:'Local SEO services in Pakistan — phone showing a city map with a gold location pin outside a local shop',
 cap:'<b>Your profile is your new shop board.</b> Categories, photos, hours and reviews decide who gets the call.',
 incH2:'What Google Business Profile optimization <em>includes</em>',
 inc:[
  ['Profile setup & verification guidance','We create or claim your profile correctly and guide you through Google’s verification step by step.'],
  ['Categories, services & description','The right primary category, full service list and a description written with your local keywords — the details Google ranks on.'],
  ['Photos, posts & updates','Real photos of your shop and work, plus regular Google posts so your profile always looks active and trustworthy.'],
  ['Google Maps ranking work','Local keyword research for your city and areas, so you show up for the searches nearby customers actually make.'],
  ['Reviews system','A simple, honest way to ask happy customers for reviews — plus professional replies to every review you receive.'],
  ['Name, address & phone consistency','Your business details kept identical across Google and directories, so Google trusts your listing.']],
 whoH2:'Who local SEO is for',
 whoLead:'If your customers come from your city or nearby areas, local SEO is usually the highest-return work you can do.',
 who:['Shops, clinics, salons, restaurants and repair services with a physical location','Businesses whose Google profile is missing, incomplete or showing wrong details','Owners getting fewer calls than competitors who rank above them on Maps','Local businesses in Dera Ghazi Khan and across Pakistan that depend on nearby customers'],
 steps:[['Profile audit','We check your current profile, categories, reviews and competitors on Google Maps.'],['Optimize','We fix every field — categories, services, hours, photos, description and service areas.'],['Reviews & posts','We set up your review system and start regular posts to keep the profile active.'],['Track & report','We monitor your Maps visibility and report calls, direction requests and enquiries.']],
 faqs:[
  ['What is Google Business Profile optimization?','It means completing and improving every part of your Google listing — category, services, hours, photos, description, posts and reviews — so Google shows your business to nearby searchers and customers trust what they see.'],
  ['Can you guarantee my business will rank first on Google Maps?','No honest provider can guarantee that — Google controls Maps rankings. We do the work that genuinely improves visibility: correct categories, complete details, real photos, steady reviews and local keywords.'],
  ['My business has no Google profile yet. Can you set it up?','Yes. We create the profile with your real business details and guide you through verification. Google itself approves verification, so timing is in Google’s hands, but we prepare everything correctly.'],
  ['How do reviews help local SEO?','Reviews are one of the strongest trust signals on Google Maps. A steady flow of genuine reviews — and polite replies to them — helps both your ranking and the customer deciding who to call.'],
  ['Do you offer local SEO in Dera Ghazi Khan?','Yes, we are based at University of Education Lahore, Dera Ghazi Khan Campus. We help DG Khan businesses locally and serve other Pakistani cities remotely, Mon–Sat 9 AM–9 PM.']]
},
'ads':{
 name:'Google & Meta Ads', icon:'ads', form:'Ads & Monetization',
 kw:'Google Ads services in Pakistan',
 kws:['Meta Ads management in Pakistan','Facebook ads for small business','PPC management services','click-to-WhatsApp ads','conversion tracking setup','AdSense setup guidance'],
 title:'Google Ads & Meta Ads Services in Pakistan | TechByRash',
 desc:'Google Ads services in Pakistan with Meta Ads management — search, Facebook and click-to-WhatsApp campaigns with full conversion tracking. Talk to us.',
 h1:'Google Ads services in Pakistan, managed <em>with care.</em>',
 intro:'Our Google Ads services in Pakistan are built to bring enquiries you can count, not just clicks. We plan, launch and manage Google Ads and Meta Ads for small businesses — with tracking set up first, so you always know what your budget brought back.',
 img:'/assets/img-01fe958d8900.webp',
 alt:'Google Ads services in Pakistan — laptop showing advertising campaign performance charts in a warm office',
 cap:'<b>Your ad account stays yours.</b> Campaigns run in your own Google and Meta accounts — you keep full access and history.',
 incH2:'What our PPC management services <em>include</em>',
 inc:[
  ['Google Search campaigns','Ads shown when customers actively search for your service — the highest-intent traffic you can buy.'],
  ['Meta Ads management','Facebook and Instagram campaigns that reach people in your city before they even start searching.'],
  ['Click-to-WhatsApp ads','Ads that open a WhatsApp chat directly — perfect for Pakistani customers who prefer messaging over forms.'],
  ['Conversion tracking setup','Call, WhatsApp and form tracking installed before launch, so decisions are based on enquiries, not guesses.'],
  ['Ad copy & creative guidance','Clear ad text and creative direction written around your offer, your city and your customer’s language.'],
  ['AdSense setup guidance','For creators and website owners: help with AdSense setup, placement and policy-safe optimization.']],
 whoH2:'Who Google and Meta Ads are for',
 whoLead:'Ads work best when you have a clear offer and can respond to enquiries quickly.',
 who:['Local services that want calls and WhatsApp enquiries this week, not next quarter','Shops and stores running offers, sales or seasonal campaigns','Businesses that tried boosting posts and got likes but no customers','Creators who need AdSense setup and monetization guidance'],
 steps:[['Audit & plan','We check your offer, landing page and competitors, then recommend Google, Meta — or both.'],['Tracking first','We set up conversion tracking so every call and WhatsApp chat is measured from day one.'],['Launch & test','Campaigns go live with careful budgets, then we test audiences, keywords and ad copy.'],['Optimize & report','We cut what wastes money, scale what brings enquiries, and report in simple words.']],
 faqs:[
  ['Should I run Google Ads or Meta Ads for my business?','Google Ads catches people already searching for your service — higher intent. Meta Ads reach people on Facebook and Instagram before they search — great for offers and local awareness. In the free audit we tell you honestly which fits your business.'],
  ['Who owns the ad account and budget?','You do. Campaigns run in your own Google and Meta accounts, and ad spend is paid directly to Google or Meta. You keep full access, data and history at all times.'],
  ['Can ads send customers to my WhatsApp?','Yes. Click-to-WhatsApp ads are one of the best options for Pakistani small businesses — one tap and the customer is chatting with you, no website form needed.'],
  ['Do you guarantee sales from ads?','No honest marketer can guarantee sales — your offer, price and response speed matter too. We guarantee proper setup, tracking and careful optimization so your budget is never wasted blindly.'],
  ['Where are you based and when can I contact you?','We are based at University of Education Lahore, Dera Ghazi Khan Campus, Dera Ghazi Khan, and work Mon–Sat, 9 AM–9 PM. Call or WhatsApp +92 327 6434422.']]
},
'youtube-growth':{
 name:'YouTube Growth', icon:'yt', form:'Social Media & YouTube Growth',
 kw:'YouTube channel growth services',
 kws:['YouTube SEO services','YouTube monetization help in Pakistan','video SEO optimization','thumbnail optimization','YouTube Shorts growth','channel audit services'],
 title:'YouTube Channel Growth Services in Pakistan | TechByRash',
 desc:'YouTube channel growth services — channel audit, YouTube SEO, thumbnails, Shorts strategy and monetization guidance for creators in Pakistan. Start now.',
 h1:'YouTube channel growth services, from a channel <em>that practices it.</em>',
 intro:'Our YouTube channel growth services come from growing our own channel, @TechByRash, with the same systems we offer you — honest YouTube SEO, better titles and thumbnails, and a content plan built around what viewers actually search for.',
 img:'/assets/img-a43d1c841ed8.webp',
 alt:'YouTube channel growth services — creator filming a video to camera in a home studio',
 cap:'<b>No bots, no bought views.</b> Only organic growth that keeps your channel safe and monetization-eligible.',
 incH2:'What our YouTube SEO services <em>include</em>',
 inc:[
  ['Complete channel audit','We review your titles, thumbnails, retention and traffic sources, then show you exactly what is holding growth back.'],
  ['Video SEO optimization','Keyword research plus titles, descriptions and tags rewritten so your videos can be found in YouTube and Google search.'],
  ['Thumbnail & title improvement','Clear, clickable thumbnails and honest titles that earn the click without misleading viewers.'],
  ['YouTube Shorts growth plan','Shorts ideas cut from your long videos and topics your audience already loves, posted on a steady schedule.'],
  ['Playlists, chapters & end screens','Structure that keeps viewers watching longer — chapters, playlists, cards and end screens set up properly.'],
  ['Monetization guidance','Eligibility checks, AdSense linking help and policy guidance so your channel stays safe on the road to the Partner Program.']],
 whoH2:'Who YouTube growth support is for',
 whoLead:'For creators who publish consistently but are not seeing the growth their effort deserves.',
 who:['New creators in Pakistan who want a proper start instead of random uploads','Channels stuck at the same subscribers and views for months','Businesses and teachers using YouTube to build trust and enquiries','Creators working toward monetization who want policy-safe guidance'],
 steps:[['Channel audit','We study your analytics, best videos and competitors to find your real growth levers.'],['Content & keyword plan','A simple calendar of topics viewers search for, matched to what you can actually produce.'],['Optimize & publish','Titles, thumbnails, descriptions and Shorts improved video by video.'],['Review & refine','We check what worked, double down on it, and plan the next month together.']],
 faqs:[
  ['Can you guarantee monetization or watch hours?','No — and be careful with anyone who promises that. Bought watch hours and subscribers violate YouTube policy and can get a channel removed. We help you grow organically toward the Partner Program requirements.'],
  ['What does a YouTube channel audit cover?','Your titles, thumbnails, click-through rate, audience retention, traffic sources and upload consistency — with a clear list of fixes in priority order.'],
  ['Do Shorts really help a channel grow?','Yes, when they are planned well. Shorts bring new viewers to your channel, and good end screens and pinned comments move them to your long videos where watch time grows.'],
  ['I am a beginner. Where should I start?','Start with a niche you can publish in every week, clear titles around real searches, and thumbnails readable on a phone. Message us and we will review your channel idea honestly before you invest time.'],
  ['How do I contact TechByRash for YouTube growth help?','WhatsApp or call +92 327 6434422, Mon–Sat 9 AM–9 PM. We are based at University of Education Lahore, Dera Ghazi Khan Campus, and work with creators across Pakistan online.']]
}
};
var ORDER=['website-design','seo','local-seo-gmb','ads','youtube-growth'];
var INDEX={
 title:'Digital Marketing Services in Pakistan | TechByRash',
 desc:'Digital marketing services in Pakistan — website design, SEO, Google Business Profile, ads and YouTube growth for small businesses. Get a free audit today.',
 kw:'digital marketing services in Pakistan',
 kws:['website design services in Pakistan','SEO services in Pakistan','local SEO services in Pakistan','Google Ads services in Pakistan','YouTube channel growth services','digital marketing in Dera Ghazi Khan'],
 img:'/assets/img-367ba09fc53e.webp',
 alt:'Digital marketing services in Pakistan — business owner reviewing growth charts on a laptop in a navy and gold office'
};

function esc(s){return s.replace(/&/g,'&amp;');}
function trustStrip(){
 return '<div class="hero-trust">'
 +'<a href="'+GMB+'" target="_blank" rel="noopener">'+STAR+' 5.0 on Google · 14 reviews →</a>'
 +'<span class="open-badge js-open-badge" role="status"><span class="ob-dot" aria-hidden="true"></span><span class="ob-text">Mon–Sat · 9 AM – 9 PM</span></span>'
 +'<span>UE Lahore, Dera Ghazi Khan Campus</span></div>';
}
function ctas(name,form){
 return '<div class="hero-ctas">'
 +'<a class="btn btn-gold" href="'+waLink(name)+'" target="_blank" rel="noopener">'+WAICON+' Get this service</a>'
 +'<a class="btn btn-outline" href="tel:+923276434422">'+CALLICON+' Call +92 327 6434422</a>'
 +'<a class="btn btn-outline" href="/contact" data-audit-service="'+esc(form)+'">Free Audit '+ARROW+'</a></div>';
}
function kwChips(kws){
 return '<div class="sp-kw" aria-label="Related searches we help with">'+kws.map(function(k){return '<span>'+esc(k)+'</span>';}).join('')+'</div>';
}
function faqHtml(faqs){
 return '<div class="faq">'+faqs.map(function(f){
  return '<details><summary>'+esc(f[0])+'<span class="plus" aria-hidden="true">+</span></summary><div class="a"><p>'+esc(f[1])+'</p></div></details>';
 }).join('')+'</div>';
}
function stepsHtml(steps){
 return '<div class="steps">'+steps.map(function(s,i){
  return '<div class="step"><div class="n">0'+(i+1)+'</div><h3>'+esc(s[0])+'</h3><p>'+esc(s[1])+'</p></div>';
 }).join('')+'</div>';
}
function relCard(slug,cls){
 var s=SERVICES[slug];
 return '<a class="'+(cls||'')+'" href="/services/'+slug+'"><img src="'+s.img+'" alt="'+esc(s.alt)+'" loading="lazy" width="1280" height="800" decoding="async">'
 +'<span class="rb"><h3>'+esc(s.name)+'</h3><p>'+esc(s.desc.split(' — ')[1]||s.desc)+'</p>'
 +'<span class="more">View service '+ARROW+'</span></span></a>';
}
function ctaBand(name,form,heading){
 return '<section class="light" style="padding-top:0"><div class="wrap"><div class="sp-cta">'
 +'<h2>'+heading+'</h2>'
 +'<p>Start with a free audit. We will look at your business honestly and tell you the best next step — no pressure, no obligation.</p>'
 +ctas(name,form)
 +'<p class="sp-loc">TechByRash · University of Education Lahore, Dera Ghazi Khan Campus, Dera Ghazi Khan · Mon–Sat 9 AM–9 PM · <a href="'+GMB+'" target="_blank" rel="noopener" style="color:var(--gold-l);font-weight:600">5.0 ★ · 14 Google reviews</a></p>'
 +'</div></div></section>';
}

function serviceGuides(slug){
 var posts=(typeof POSTS!=='undefined'?POSTS:[]).filter(function(p){return p.service===slug;}).slice(0,3);
 if(!posts.length)return '';
 return '<section class="light" style="padding-top:0"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">Related guides</span><h2>Learn before you <em>spend</em></h2><p>Free, practical articles from the TechByRash blog on this exact topic — written for small businesses in Pakistan.</p></div>'
 +'<div class="blog-grid'+(posts.length<3?' blog-grid-2':'')+'">'+posts.map(blogCard).join('')+'</div>'
 +'<div class="all-services-row"><a class="btn btn-navy" href="/blog">View all blog articles '+ARROW+'</a></div>'
 +'</div></section>';
}
function renderService(slug){
 var s=SERVICES[slug];
 var related=ORDER.filter(function(x){return x!==slug;});
 return ''
 +'<section class="sp-hero"><div class="wrap">'
 +'<nav class="sp-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><a href="/services">Services</a><span aria-hidden="true">›</span><span aria-current="page">'+esc(s.name)+'</span></nav>'
 +'<div class="sp-grid"><div>'
 +'<span class="eyebrow">'+esc(s.kw)+'</span>'
 +'<h1>'+s.h1+'</h1>'
 +'<p class="sub">'+esc(s.intro)+'</p>'
 +ctas(s.name,s.form)
 +trustStrip()
 +kwChips(s.kws)
 +'</div>'
 +'<figure class="sp-fig"><img src="'+s.img+'" alt="'+esc(s.alt)+'" fetchpriority="high" width="1280" height="800" decoding="async"><figcaption>'+s.cap+'</figcaption></figure>'
 +'</div></div></section>'

 +'<section class="light"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">What is included</span><h2>'+s.incH2+'</h2></div>'
 +'<div class="sp-inc">'+s.inc.map(function(it){
    return '<article class="sp-card"><div class="ic">'+ICONS[s.icon]+'</div><h3>'+esc(it[0])+'</h3><p>'+esc(it[1])+'</p></article>';
  }).join('')+'</div>'
 +'</div></section>'

 +'<section class="dark"><div class="wrap"><div class="sp-who"><div>'
 +'<span class="eyebrow">Who it is for</span><h2>'+esc(s.whoH2)+'</h2><p class="lead">'+esc(s.whoLead)+'</p></div>'
 +'<ul>'+s.who.map(function(w){return '<li>'+CHECK+'<span>'+esc(w)+'</span></li>';}).join('')+'</ul>'
 +'</div></div></section>'

 +'<section class="light"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">How it works</span><h2>A calm, clear <em>process.</em></h2><p>You always know what is happening and what comes next — updates on one WhatsApp thread.</p></div>'
 +stepsHtml(s.steps)
 +'</div></section>'

 +'<section class="light" style="padding-top:0"><div class="wrap">'
 +'<div class="sec-head" style="margin-inline:auto;text-align:center"><span class="eyebrow" style="justify-content:center">Questions</span><h2>'+esc(s.name)+' — <em>common questions</em></h2></div>'
 +faqHtml(s.faqs)
 +'</div></section>'

 +'<section class="light" style="padding-top:0"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">Related services</span><h2>Grow further with <em>TechByRash</em></h2></div>'
 +'<div class="sp-rel">'+related.map(function(r){return relCard(r);}).join('')+'</div>'
 +'</div></section>'
 +serviceGuides(slug)
 +ctaBand(s.name,s.form,'Ready to start with '+esc(s.name)+'?');
}

function renderIndex(){
 var faqs=[
  ['Which digital marketing service should my business start with?','It depends on where your customers are. Local businesses usually start with Google Business Profile and a good website; businesses that need enquiries fast add Google or Meta Ads. The free audit tells you the honest order.'],
  ['Do you work with businesses outside Dera Ghazi Khan?','Yes. We are based at University of Education Lahore, Dera Ghazi Khan Campus, and work with clients across Pakistan over WhatsApp and calls, Mon–Sat 9 AM–9 PM.'],
  ['How do I get started with TechByRash?','Tap “Get this service” on any service, or send the free audit form. We reply on WhatsApp, review your business, and share a clear plan before any commitment.'],
  ['Do you guarantee rankings, sales or monetization?','No — nobody honest can. Google, Meta and YouTube control their platforms. We guarantee careful work, honest advice and reporting you can understand.']];
 return ''
 +'<section class="sp-hero"><div class="wrap">'
 +'<nav class="sp-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span aria-current="page">Services</span></nav>'
 +'<div class="sp-grid"><div>'
 +'<span class="eyebrow">'+esc(INDEX.kw)+'</span>'
 +'<h1>Digital marketing services in Pakistan, <em>done properly.</em></h1>'
 +'<p class="sub">Five focused services for small businesses — websites, SEO, Google Maps visibility, ads and YouTube growth. No 300-item menu, just the work that brings calls and WhatsApp enquiries.</p>'
 +ctas('Digital Marketing','Not sure — advise me')
 +trustStrip()
 +kwChips(INDEX.kws)
 +'</div>'
 +'<figure class="sp-fig"><img src="'+INDEX.img+'" alt="'+esc(INDEX.alt)+'" fetchpriority="high" width="1280" height="800" decoding="async"><figcaption><b>One team, one WhatsApp thread.</b> Every service below is handled by TechByRash directly — no outsourcing, no confusion.</figcaption></figure>'
 +'</div></div></section>'

 +'<section class="light"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">Our services</span><h2>Choose the service <em>your business needs</em></h2><p>Open any service to see what is included, how it works and honest answers to common questions.</p></div>'
 +'<div class="sp-index-grid">'+ORDER.map(function(r){return relCard(r,'sp-rel-card');}).join('')+'</div>'
 +'</div></section>'

 +'<section class="dark"><div class="wrap"><div class="sp-who"><div>'
 +'<span class="eyebrow">Who we help</span><h2>Built for small businesses in Pakistan</h2><p class="lead">From Dera Ghazi Khan to anywhere in Pakistan — if your customers are on Google, Maps, Facebook or YouTube, we can help you reach them.</p></div>'
 +'<ul>'
 +'<li>'+CHECK+'<span>Shops, clinics, salons and local services that live on nearby customers</span></li>'
 +'<li>'+CHECK+'<span>Businesses with no website, or a website that brings no enquiries</span></li>'
 +'<li>'+CHECK+'<span>Owners tired of vague reports and guaranteed-ranking promises</span></li>'
 +'<li>'+CHECK+'<span>Creators growing a YouTube channel the honest, policy-safe way</span></li>'
 +'</ul></div></div></section>'

 +'<section class="light"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">How it works</span><h2>A calm, clear <em>process.</em></h2></div>'
 +stepsHtml([['Free audit','We review your website, Google profile and competitors — free, before you commit.'],['Honest plan','What we will do, in what order, and what we will not waste your money on.'],['Implement','Design, SEO, ads or channel work done carefully, with WhatsApp updates.'],['Report','Simple reporting: what changed, what it brought, and the next step.']])
 +'</div></section>'

 +'<section class="light" style="padding-top:0"><div class="wrap">'
 +'<div class="sec-head" style="margin-inline:auto;text-align:center"><span class="eyebrow" style="justify-content:center">Questions</span><h2>Services — <em>common questions</em></h2></div>'
 +faqHtml(faqs)
 +'</div></section>'

 +ctaBand('Digital Marketing','Not sure — advise me','Not sure which service you need?');
}


/* ---------- main pages: /work /videos /reviews /about /contact ---------- */
var TICK='<svg class="tick" viewBox="0 0 24 24" role="img" aria-label="Verified Google review"><title>Verified Google review</title><circle cx="12" cy="12" r="10" fill="#1D9BF0"/><path d="M8.2 12.6l2.5 2.5 5-5.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var GLOGO='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"/></svg>';
var EXT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
var PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
var TIKTOK='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.6 6.3a4.8 4.8 0 0 1-3.5-4.6h-3.4v13.2a2.9 2.9 0 1 1-2-2.7V8.7a6.3 6.3 0 1 0 5.4 6.2V8.2a8 8 0 0 0 4.6 1.5V6.3h-1.1z"/></svg>';
var YTICON=ICONS.yt;
function starsRow(){var s='';for(var i=0;i<5;i++)s+=STAR;return '<div class="gr-stars" role="img" aria-label="Rated 5 out of 5 stars">'+s+'</div>';}
function pageHero(p,ctasHtml){
 return '<section class="sp-hero"><div class="wrap">'
 +'<nav class="sp-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span aria-current="page">'+esc(p.crumb)+'</span></nav>'
 +'<div class="sp-grid"><div>'
 +'<span class="eyebrow">'+esc(p.kw)+'</span>'
 +'<h1>'+p.h1+'</h1>'
 +'<p class="sub">'+esc(p.intro)+'</p>'
 +ctasHtml
 +trustStrip()
 +kwChips(p.kws)
 +'</div>'
 +'<figure class="sp-fig"><img src="'+p.img+'" alt="'+esc(p.alt)+'" fetchpriority="high" width="1280" height="800" decoding="async"><figcaption>'+p.cap+'</figcaption></figure>'
 +'</div></div></section>';
}
function relServices(slugs,heading){
 return '<section class="light" style="padding-top:0"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">Related services</span><h2>'+heading+'</h2></div>'
 +'<div class="sp-rel">'+slugs.map(function(r){return relCard(r);}).join('')+'</div>'
 +'</div></section>';
}
function faqSection(heading,faqs){
 return '<section class="light" style="padding-top:0"><div class="wrap">'
 +'<div class="sec-head" style="margin-inline:auto;text-align:center"><span class="eyebrow" style="justify-content:center">Questions</span><h2>'+heading+'</h2></div>'
 +faqHtml(faqs)+'</div></section>';
}

/* ----- Work ----- */
function renderWork(){
 var p=PAGES.work;
 var faqs=[
  ['Can I see examples of your web design work in Pakistan?','Yes. This page shows our real work, including Card Smith Pro, our own TechByRash channels and the founder portfolio at rashidazam.me. Message us on WhatsApp and we will walk you through any example in detail.'],
  ['Do you share SEO case studies with results?','We share real work and real Google reviews instead of invented numbers. SEO results depend on your market and competition, so in the free audit we explain honestly what is realistic for your business.'],
  ['Can you build a website like Card Smith Pro for my business?','Yes. We build WordPress business websites with service pages, local SEO structure and WhatsApp contact buttons. Tell us about your business and we will suggest the right pages.'],
  ['Where is TechByRash based?','We are based at University of Education Lahore, Dera Ghazi Khan Campus, Dera Ghazi Khan, and work with clients across Pakistan and abroad, Mon–Sat 9 AM–9 PM.']];
 var html=pageHero(p,ctas('Website Design','Website Design'))
 +'<section class="light"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">Selected work</span><h2>Real projects, <em>no invented numbers.</em></h2><p>Every example below is live and clickable. We would rather show a small amount of real work than a long list of claims.</p></div>'
 +'<div class="proof-grid">'
 +'<article class="proof-card proof-wide"><img src="/assets/img-089cc89ab967.webp" alt="Card Smith Pro WordPress website design project by TechByRash — access card duplication business in Dubai" loading="lazy" width="1280" height="800" decoding="async"><div class="rb"><span class="tag">Client website · WordPress + Elementor · Dubai, UAE</span><h3>Card Smith Pro — cardssmithpro.com</h3><p>A complete WordPress website for a Dubai access-card duplication business: 13 live pages with clear service pages, local search structure and ongoing SEO care by TechByRash.</p><ul class="proof-list"><li>'+CHECK+'<span>13 service and information pages, built with WordPress and Elementor</span></li><li>'+CHECK+'<span>Service-page structure made for local Google searches in Dubai</span></li><li>'+CHECK+'<span>Ongoing SEO audits and improvements by TechByRash</span></li></ul><a class="more" href="https://cardssmithpro.com" target="_blank" rel="noopener">Visit cardssmithpro.com '+EXT+'</a></div></article>'
 +'<article class="proof-card"><img src="/assets/img-a43d1c841ed8.webp" alt="TechByRash YouTube channel — SEO, WordPress and AI tutorials by TechByRash" loading="lazy" width="1280" height="800" decoding="async"><div class="rb"><span class="tag">Our own brand · YouTube + TikTok</span><h3>TechByRash on YouTube &amp; TikTok</h3><p>Our own content brand — practical tutorials on SEO, WordPress, AI tools and YouTube growth, published and optimized in-house at @TechByRash and @techbyrash.</p><a class="more" href="/videos">Watch our video tutorials '+ARROW+'</a></div></article>'
 +'<article class="proof-card"><img src="/assets/img-904859ae07c6.webp" alt="TechByRash Google Business Profile rated 5.0 with 14 verified Google reviews" loading="lazy" width="1280" height="800" decoding="async"><div class="rb"><span class="tag">Google profile · 5.0 rating</span><h3>TechByRash on Google — 5.0, 14 reviews</h3><p>Our Google Business Profile in Dera Ghazi Khan, rated 5.0 from 14 verified client reviews. The same local SEO care we offer your business.</p><a class="more" href="/reviews">Read our Google reviews '+ARROW+'</a></div></article>'
 +'<article class="proof-card"><img src="/assets/img-1d17d526de31.webp" alt="Rashid Azam founder portfolio rashidazam.me — web developer and SEO specialist in Pakistan" loading="lazy" width="1280" height="800" decoding="async"><div class="rb"><span class="tag">Founder portfolio · Next.js</span><h3>rashidazam.me — founder portfolio</h3><p>The personal portfolio of our founder, Rashid Azam — services, work and writing, built with Next.js and kept fast.</p><a class="more" href="https://rashidazam.me" target="_blank" rel="noopener">Visit rashidazam.me '+EXT+'</a></div></article>'
 +'</div></div></section>'
 +'<section class="dark"><div class="wrap"><div class="sp-who"><div>'
 +'<span class="eyebrow">How we work</span><h2>Honest work you can check yourself</h2><p class="lead">No fake case-study numbers, no borrowed logos. Click every example, read every review, and ask us anything on WhatsApp before you decide.</p></div>'
 +'<ul><li>'+CHECK+'<span>Live websites and profiles you can open and verify</span></li><li>'+CHECK+'<span>Real Google reviews with reviewer names and photos</span></li><li>'+CHECK+'<span>Free audit before any commitment — honest advice first</span></li><li>'+CHECK+'<span>Clear reporting in simple words, on one WhatsApp thread</span></li></ul>'
 +'</div></div></section>'
 +faqSection('Work — <em>common questions</em>',faqs)
 +relServices(['website-design','seo','local-seo-gmb','youtube-growth'],'Start a project <em>like these</em>')
 +ctaBand('Website Design','Website Design','Want your business on this page?');
 return {html:html,faqs:faqs};
}

/* ----- Videos ----- */
var VIDEOS=[
 {id:'QcSEB2kTuf8',cat:'wordpress',label:'WordPress',img:'/assets/img-764ec8e6bc7c.webp',alt:'SEO and WordPress tutorial thumbnail — build a fully optimized WordPress website using Muse AI',title:'How to Build a Fully Optimized WordPress Website Using Muse AI (2026)'},
 {id:'Vk15unEquC8',cat:'seo ai',label:'SEO · AI',img:'/assets/img-a1476256a1ef.webp',alt:'SEO tutorial thumbnail — how to build high quality backlinks with Muse AI',title:'How to Build High Quality Backlinks with Muse AI'},
 {id:'m9yVW6r3ido',cat:'ai',label:'AI Automation',img:'/assets/img-328a3d7e30c4.webp',alt:'AI tools tutorial thumbnail — AI social media automation 2026 with Muse AI',title:'AI Social Media Automation 2026 — Manage All Accounts with Muse AI'},
 {id:'DTQi88T3nFA',cat:'seo',label:'SEO',img:'/assets/img-186e34d632c7.webp',alt:'SEO audit tutorial thumbnail — website SEO audit using Replit in 5 minutes',title:'I Audited My Website SEO Using Replit in 5 Minutes'},
 {id:'aFUkdyCVe_c',cat:'youtube',label:'YouTube Growth',img:'/assets/img-bacacdeab92a.webp',alt:'YouTube growth tutorial thumbnail — YouTube Copyright Master Class 2026',title:'YouTube Copyright Master Class 2026 — Class 1, Beginner to Advanced'},
 {id:'gB8jlNnIjnM',cat:'ai',label:'AI Tools',img:'/assets/img-cdf236f01ce4.webp',alt:'AI tools tutorial thumbnail — optimize your LinkedIn profile using Muse AI',title:'How to Optimize Your LinkedIn Profile Using Muse AI (2026)'}
];
function videoCard(v){
 var url='https://www.youtube.com/watch?v='+v.id;
 return '<article class="vcard" data-cat="'+v.cat+'">'
 +'<a class="vthumb" href="'+url+'" target="_blank" rel="noopener" aria-label="Watch on YouTube: '+esc(v.title)+'"><img src="'+v.img+'" alt="'+esc(v.alt)+'" width="1280" height="720" loading="lazy" decoding="async"><span class="play">'+PLAY+'</span></a>'
 +'<div class="vmeta"><span class="cat">'+esc(v.label)+'</span><h3><a href="'+url+'" target="_blank" rel="noopener">'+esc(v.title)+'</a></h3>'
 +'<a class="watch-link" href="'+url+'" target="_blank" rel="noopener">Watch on YouTube '+EXT+'</a></div></article>';
}
function renderVideos(){
 var p=PAGES.videos;
 var faqs=[
  ['Where can I watch TechByRash SEO and WordPress tutorials?','All tutorials are free on our YouTube channel, @TechByRash. Tap any thumbnail on this page and the video opens on YouTube. Short tips are also posted on TikTok at @techbyrash.'],
  ['Are the tutorials suitable for beginners in Pakistan?','Yes. Videos are made in simple language for small business owners, students and creators in Pakistan who want practical SEO, WordPress, AI and YouTube growth skills.'],
  ['Can TechByRash help grow my own YouTube channel?','Yes. Our YouTube growth service covers channel audit, video SEO, titles, thumbnails and monetization guidance — the same systems we use on @TechByRash.']];
 var html=pageHero(p,'<div class="hero-ctas"><a class="btn btn-gold" href="https://www.youtube.com/@TechByRash" target="_blank" rel="noopener">'+YTICON+' Subscribe on YouTube</a><a class="btn btn-outline" href="https://www.tiktok.com/@techbyrash" target="_blank" rel="noopener">'+TIKTOK+' Follow on TikTok</a></div>')
 +'<section class="dark"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">Video tutorials</span><h2>SEO, WordPress, AI &amp; YouTube <em>tutorials</em></h2><p>Real videos from our channel. Use the filters, then tap a thumbnail to watch on YouTube.</p></div>'
 +'<div class="filters" role="group" aria-label="Filter videos by category">'
 +'<button class="chip active" type="button" data-pfilter="all">All</button>'
 +'<button class="chip" type="button" data-pfilter="seo">SEO</button>'
 +'<button class="chip" type="button" data-pfilter="wordpress">WordPress</button>'
 +'<button class="chip" type="button" data-pfilter="ai">AI Tools</button>'
 +'<button class="chip" type="button" data-pfilter="youtube">YouTube Growth</button></div>'
 +'<div class="vgrid" id="pageVideoGrid">'+VIDEOS.map(videoCard).join('')+'</div>'
 +'<div class="channel-cta"><a class="btn btn-gold" href="https://www.youtube.com/@TechByRash" target="_blank" rel="noopener">'+YTICON+' Subscribe — @TechByRash</a>'
 +'<a class="btn btn-outline" href="https://www.tiktok.com/@techbyrash" target="_blank" rel="noopener">'+TIKTOK+' TikTok — @techbyrash</a></div>'
 +'</div></section>'
 +faqSection('Videos — <em>common questions</em>',faqs)
 +relServices(['youtube-growth','seo','website-design','ads'],'Learn it, or let us <em>do it for you</em>')
 +ctaBand('YouTube Growth','Social Media & YouTube Growth','Want help growing your channel?');
 return {html:html,faqs:faqs};
}

/* ----- Reviews ----- */
var REVIEWS=[
 {n:'Ali Khan',img:'/assets/img-f083762e03b4.jpg',d:'6 weeks ago',t:'Highly Recommend'},
 {n:'Shakeel',img:'/assets/img-a93aa82913d7.jpg',d:'6 weeks ago',t:'I had a great experience with TechByRash. Their services are professional, reliable, and impressive. Their team is responsive, and they truly understand digital marketing. Highly recommended for anyone looking to grow their business online!'},
 {n:'fatima sheraz',ini:'F',bg:'#D81B60',d:'6 weeks ago',t:'',ratingOnly:true},
 {n:'Waseem Riaz',img:'/assets/img-13402a6971b4.jpg',d:'6 weeks ago',t:'TechByRash exceeded my expectations with their digital marketing services. Professional, results-driven, and creative approach. Highly recommend!'},
 {n:'Maliha Arshad',img:'/assets/img-f124d2f64a3a.jpg',d:'6 weeks ago',t:'I had a great experience with TechByRash! Their digital marketing strategies, creativity, and professional approach are truly impressive. They understand how to build an online presence and make a brand stand out. Their dedication, innovative ideas, and quality of work are highly appreciable. Highly recommended for anyone looking to grow their business digitally. Keep up the great work! ❤️✨'},
 {n:'Meesamraza Maril',img:'/assets/img-9269debab4cf.jpg',d:'6 weeks ago',t:'I had a positive experience with TechByRash concerning SEO services. I highly recommend their expertise.'},
 {n:'Zeshan Raza',ini:'Z',bg:'#1E88E5',d:'6 weeks ago',t:'Pure Love with Pure Skilled knowledge'},
 {n:'Arslan Zafar',ini:'A',bg:'#00897B',d:'6 weeks ago',t:'I had a great experience with TechByRash for Digital Marketing services. I highly recommend their expertise.'},
 {n:'Asim Ali',img:'/assets/img-4dff6fb41d70.jpg',d:'6 weeks ago',t:'I had a positive experience with TechByRash concerning SEO services. I highly recommend their expertise.'},
 {n:'Babar Iqbal',img:'/assets/img-28195c37f8b9.jpg',d:'6 weeks ago',t:'Great SEO services! Very professional, knowledgeable, and dedicated. Highly recommended for anyone looking to grow online.'},
 {n:'Samar',ini:'S',bg:'#F4511E',d:'6 weeks ago',t:'Good experience .'},
 {n:'Shamshir Ahmad',img:'/assets/img-85f471c0c796.jpg',d:'6 weeks ago',t:'Best SEO service I have ever used. Great communication, on-time delivery and real results. 100% satisfied!'},
 {n:'Yasir Shah',img:'/assets/img-fa8956cc3069.jpg',d:'6 weeks ago',t:'Excellent service and a wonderful experience! Highly recommended. Keep up the great work!'},
 {n:'Malik Javed',ini:'M',bg:'#37474F',d:'32 weeks ago',t:'Working with TechByRash was a great experience. Their SEO and digital marketing strategies helped increase our reach and engagement, while the website design was clean, fast, and professional. Rashid Azam handled the project with complete professionalism and delivered everything on time. Highly recommended for businesses looking for reliable web development and marketing services.'}
];
function reviewCard(r){
 var avatar=r.img
  ?'<img class="gr-avatar" src="'+r.img+'" alt="'+esc(r.n)+' — Google profile photo" width="256" height="256" loading="lazy" decoding="async">'
  :'<span class="gr-avatar" style="background:'+r.bg+'" aria-hidden="true">'+r.ini+'</span>';
 var long=r.t.length>180;
 var text=r.ratingOnly
  ?'<p class="gr-text gr-rating-only">5-star rating on Google</p>'
  :'<p class="gr-text'+(long?' gr-clamp':'')+'">'+esc(r.t)+'</p>'+(long?'<button class="gr-readmore" type="button" aria-expanded="false">Read more</button>':'');
 return '<article class="g-review"><div class="gr-head">'+avatar
 +'<div class="gr-who"><span class="gr-name">'+esc(r.n)+' '+TICK+'</span><span class="gr-meta">'+esc(r.d)+' · Posted on Google</span></div>'
 +'<span class="gr-g">'+GLOGO+'</span></div>'+starsRow()+text+'</article>';
}
function grSummary(){
 return '<div class="gr-summary"><div class="gr-sum-brand"><span class="gr-g-badge">'+GLOGO+'</span><span><b>TechByRash on Google</b><span>Dera Ghazi Khan, Punjab, Pakistan</span></span></div>'
 +'<div class="gr-score"><span class="gr-num">5.0</span><span><span class="stars" role="img" aria-label="Rated 5 out of 5 stars">'+STAR+STAR+STAR+STAR+STAR+'</span><span class="gr-based">Based on 14 verified Google reviews</span></span></div>'
 +'<span class="gr-actions"><a class="btn btn-gold" href="'+GMB+'" target="_blank" rel="noopener">Read all reviews on Google</a><a class="btn btn-outline" href="'+GMB+'" target="_blank" rel="noopener">Write a review</a></span></div>';
}
function renderReviews(){
 var p=PAGES.reviews;
 var faqs=[
  ['Are TechByRash Google reviews real?','Yes. Every review on this page is copied from our Google Business Profile with the reviewer name, photo and words as posted. Tap Read all reviews on Google to verify them yourself.'],
  ['What rating does TechByRash have on Google?','TechByRash is rated 5.0 on Google from 14 verified reviews, as shown on our Google Business Profile in Dera Ghazi Khan.'],
  ['How can I leave a review for TechByRash?','Tap Write a review on this page — it opens our Google profile, where you can share your experience. Genuine reviews help other small businesses choose with confidence.']];
 var html=pageHero(p,'<div class="hero-ctas"><a class="btn btn-gold" href="'+GMB+'" target="_blank" rel="noopener">Read all reviews on Google</a><a class="btn btn-outline" href="'+GMB+'" target="_blank" rel="noopener">Write a review</a></div>')
 +'<section class="light"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">Google reviews</span><h2>All 14 verified <em>Google reviews</em></h2><p>Reviewer photos, blue ticks, stars, dates and words exactly as posted on Google. Nothing edited, nothing invented.</p></div>'
 +grSummary()
 +'<div class="reviews-grid">'+REVIEWS.map(reviewCard).join('')+'</div>'
 +'<p class="gr-note">Reviews as shown on Google on 22 December 2026. New reviews appear on <a href="'+GMB+'" target="_blank" rel="noopener">our Google profile</a> first.</p>'
 +'</div></section>'
 +faqSection('Reviews — <em>common questions</em>',faqs)
 +relServices(['seo','local-seo-gmb','website-design','ads'],'Services our clients <em>review</em>')
 +ctaBand('Digital Marketing','Not sure — advise me','Want results worth reviewing?');
 return {html:html,faqs:faqs};
}

/* ----- About ----- */
function renderAbout(){
 var p=PAGES.about;
 var faqs=[
  ['Who founded TechByRash?','TechByRash was founded by Rashid Azam, a web developer and SEO specialist based in Dera Ghazi Khan, Punjab, Pakistan. You can see his personal portfolio at rashidazam.me.'],
  ['What services does TechByRash offer?','Website design, SEO, local SEO and Google Business Profile optimization, Google and Meta Ads, and YouTube channel growth — focused services for small businesses, explained in plain words.'],
  ['Where is TechByRash located and what are the working hours?','We are based at University of Education Lahore, Dera Ghazi Khan Campus, Dera Ghazi Khan. Working hours are Monday to Saturday, 9 AM to 9 PM Pakistan time; Sunday is closed.'],
  ['How do I contact TechByRash?','Call or WhatsApp +92 327 6434422 during working hours, or send the free audit form on our contact page. You can also follow @TechByRash on YouTube and @techbyrash on TikTok.']];
 var html=pageHero(p,ctas('Digital Marketing','Not sure — advise me'))
 +'<section class="light"><div class="wrap"><div class="founder-grid">'
 +'<div class="founder-card"><span class="founder-ring"><img src="/assets/img-7607577baf5f.webp" alt="Rashid Azam, founder of TechByRash — web developer and SEO specialist in Dera Ghazi Khan, Pakistan" width="640" height="640" loading="lazy" decoding="async"></span>'
 +'<h2>Rashid Azam</h2><p class="founder-role">Founder, TechByRash<br>Web Developer &amp; SEO Specialist</p>'
 +'<p>Based in Dera Ghazi Khan, Punjab. Rashid leads every TechByRash project personally — strategy, design, SEO and reporting.</p>'
 +'<a class="btn btn-navy" href="https://rashidazam.me" target="_blank" rel="noopener">Founder portfolio — rashidazam.me '+EXT+'</a></div>'
 +'<div class="about-copy"><span class="eyebrow">Our story</span><h2>A small studio with a <em>simple promise</em></h2>'
 +'<p>TechByRash was founded by <strong>Rashid Azam</strong> — web developer and SEO specialist — to give small businesses the same quality of website and search presence big brands pay agencies for, explained in plain words.</p>'
 +'<p>We work from <strong>University of Education Lahore, Dera Ghazi Khan Campus</strong>, and help shops, clinics, services and creators across Pakistan get found on Google, Google Maps, Facebook, YouTube and TikTok — and turn that visibility into calls and WhatsApp enquiries.</p>'
 +'<h3>What we do</h3><p>Website design, SEO, local SEO and Google Business Profile optimization, Google and Meta Ads, and YouTube growth. Five focused services, done properly — no 300-item menu.</p>'
 +'<h3>How we work</h3><p>A free, honest audit first. Then a clear plan, careful implementation, and reporting you can actually read. No guaranteed-ranking promises, no fake numbers — our <a href="/reviews">5.0 Google rating from 14 reviews</a> and our <a href="/work">live work</a> speak for us.</p>'
 +'<div class="social-row"><a class="btn btn-navy" href="https://www.youtube.com/@TechByRash" target="_blank" rel="noopener">'+YTICON+' YouTube</a>'
 +'<a class="btn btn-navy" href="https://www.tiktok.com/@techbyrash" target="_blank" rel="noopener">'+TIKTOK+' TikTok</a>'
 +'<a class="btn btn-navy" href="'+GMB+'" target="_blank" rel="noopener">Google Profile</a>'
 +'<a class="btn btn-gold" href="https://wa.me/923276434422" target="_blank" rel="noopener">'+WAICON+' WhatsApp</a></div>'
 +'</div></div></div></section>'
 +'<section class="dark"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">Our values</span><h2>How TechByRash <em>works for you</em></h2></div>'
 +'<div class="steps">'
 +'<div class="step"><div class="n">01</div><h3>Audit</h3><p>We review your website, Google profile and competitors — free, before you commit to anything.</p></div>'
 +'<div class="step"><div class="n">02</div><h3>Plan</h3><p>A short, honest plan: what we will do, in what order, and what we will not waste your money on.</p></div>'
 +'<div class="step"><div class="n">03</div><h3>Implement</h3><p>Design, SEO and ads work done carefully, with updates on WhatsApp as each piece goes live.</p></div>'
 +'<div class="step"><div class="n">04</div><h3>Report</h3><p>Simple reporting you can actually read — what changed, what it brought, and the next step.</p></div>'
 +'</div>'
 +'<p class="about-loc">TechByRash · University of Education Lahore, Dera Ghazi Khan Campus, Dera Ghazi Khan, Punjab, Pakistan · Mon–Sat 9 AM–9 PM · <span class="open-badge js-open-badge" role="status"><span class="ob-dot" aria-hidden="true"></span><span class="ob-text">Mon–Sat · 9 AM – 9 PM</span></span></p>'
 +'</div></section>'
 +faqSection('About TechByRash — <em>common questions</em>',faqs)
 +relServices(ORDER.slice(0,4),'Explore our <em>services</em>')
 +ctaBand('Digital Marketing','Not sure — advise me','Ready to grow with TechByRash?');
 return {html:html,faqs:faqs};
}

/* ----- Contact ----- */
function renderContact(){
 var p=PAGES.contact;
 var faqs=[
  ['How does the free audit work?','Fill in the form on this page and it opens WhatsApp with your details ready to send. We review your website or Google profile and reply during working hours with what we found and what we would fix first.'],
  ['What are TechByRash working hours?','Monday to Saturday, 9 AM to 9 PM Pakistan time. Sunday is closed — messages sent then are answered Monday morning.'],
  ['Where is TechByRash located?','University of Education Lahore, Dera Ghazi Khan Campus, Dera Ghazi Khan, Punjab, Pakistan. Most work is done online over WhatsApp and calls, so we serve clients across Pakistan.'],
  ['Which service should I choose in the form?','Pick the closest option, or choose Not sure — advise me. In the free audit we will recommend the honest starting point for your business.']];
 var html=pageHero(p,'<div class="hero-ctas"><a class="btn btn-gold" href="tel:+923276434422">'+CALLICON+' Call +92 327 6434422</a><a class="btn btn-outline" href="https://wa.me/923276434422?text='+encodeURIComponent('Hi TechByRash, I need details about your services.')+'" target="_blank" rel="noopener">'+WAICON+' Chat on WhatsApp</a></div>')
 +'<section class="light"><div class="wrap">'
 +'<div class="contact-big">'
 +'<a class="big-cta big-call" href="tel:+923276434422"><span class="ic">'+CALLICON+'</span><span><b>Call TechByRash</b><small>+92 327 6434422 · Mon–Sat 9 AM–9 PM</small></span></a>'
 +'<a class="big-cta big-wa" href="https://wa.me/923276434422?text='+encodeURIComponent('Hi TechByRash, I need details about your services.')+'" target="_blank" rel="noopener"><span class="ic">'+WAICON+'</span><span><b>WhatsApp TechByRash</b><small>Fastest reply during working hours</small></span></a>'
 +'</div>'
 +'<div class="audit-grid">'
 +'<div class="audit-info"><span class="eyebrow">Free audit</span><h2>Start with a <em>free, honest audit.</em></h2>'
 +'<p>Send the form and it opens WhatsApp with your details ready. We reply during working hours with what we found and what we would fix first — no spam, no obligation.</p>'
 +'<div class="contact-rows">'
 +'<div class="crow"><span class="ic">'+ICONS.pin+'</span><span><b>Location</b><span>University of Education Lahore, Dera Ghazi Khan Campus, Dera Ghazi Khan, Punjab, Pakistan</span></span></div>'
 +'<div class="crow"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><span><b>Working hours</b><span>Monday–Saturday · 9:00 AM – 9:00 PM · Sunday closed</span><br><span class="open-badge js-open-badge" role="status"><span class="ob-dot" aria-hidden="true"></span><span class="ob-text">Mon–Sat · 9 AM – 9 PM</span></span></span></div>'
 +'<div class="crow"><span class="ic">'+CALLICON+'</span><span><b>Call / WhatsApp</b><a href="tel:+923276434422">+92 327 6434422</a></span></div>'
 +'</div>'
 +'<div class="social-row"><a class="btn btn-navy" href="https://www.youtube.com/@TechByRash" target="_blank" rel="noopener">'+YTICON+' YouTube</a>'
 +'<a class="btn btn-navy" href="https://www.tiktok.com/@techbyrash" target="_blank" rel="noopener">'+TIKTOK+' TikTok</a>'
 +'<a class="btn btn-navy" href="'+GMB+'" target="_blank" rel="noopener">Google Profile</a></div>'
 +'</div>'
 +'<form class="audit" id="contactForm" novalidate><h3>Request your free audit</h3><p>Fill this in — we will continue on WhatsApp, no spam, no obligation.</p>'
 +'<div class="frow"><div class="field" id="cf-name"><label for="cName">Your name *</label><input id="cName" name="name" type="text" autocomplete="name" placeholder="e.g. Ahmed Khan"><span class="err">Please enter your name.</span></div>'
 +'<div class="field"><label for="cBusiness">Business name</label><input id="cBusiness" name="business" type="text" autocomplete="organization" placeholder="e.g. Khan Electronics"></div></div>'
 +'<div class="field"><label for="cLink">Website or Google profile link</label><input id="cLink" name="link" type="url" inputmode="url" placeholder="https://yourwebsite.com"></div>'
 +'<div class="field" id="cf-service"><label for="cService">Service needed *</label><select id="cService" name="service"><option value="">Select a service…</option><option>Website Design</option><option>SEO</option><option>Local SEO &amp; Google Business Profile</option><option>Ads &amp; Monetization</option><option>Social Media &amp; YouTube Growth</option><option>Not sure — advise me</option></select><span class="err">Please select a service.</span></div>'
 +'<div class="field"><label for="cMsg">Message</label><textarea id="cMsg" name="message" placeholder="Tell us briefly about your business and goal…"></textarea></div>'
 +'<button class="btn btn-gold" type="submit">'+WAICON+' Send via WhatsApp</button>'
 +'<p class="form-note">Opens WhatsApp with your message ready to send.</p></form>'
 +'</div></div></section>'
 +faqSection('Contact — <em>common questions</em>',faqs)
 +relServices(ORDER.slice(0,4),'Or explore a <em>specific service</em>');
 return {html:html,faqs:faqs};
}

var PAGES={
 work:{crumb:'Work',kw:'web design portfolio in Pakistan',kws:['SEO case studies Pakistan','WordPress website examples','small business website portfolio','web design in Dera Ghazi Khan'],
  title:'Web Design Portfolio in Pakistan | TechByRash Work',
  desc:'See our web design portfolio in Pakistan: Card Smith Pro website, YouTube and TikTok channels, 5.0 Google profile and founder work. View the real projects.',
  h1:'Our web design portfolio in Pakistan, <em>real work only.</em>',
  intro:'This web design portfolio in Pakistan shows live websites, real channels and a verified Google profile — click every example and check it yourself. This is the standard of work your business gets.',
  img:'/assets/img-1d17d526de31.webp',
  alt:'Web design portfolio in Pakistan — TechByRash business website designs shown on laptop and phone',
  cap:'<b>Proof over promises.</b> Every project on this page is live, clickable and verifiable.',
  type:'CollectionPage',render:renderWork},
 videos:{crumb:'Videos',kw:'SEO and WordPress tutorials in Pakistan',kws:['YouTube SEO tutorials','WordPress tutorials Pakistan','AI tools tutorials','YouTube growth tips'],
  title:'SEO & WordPress Video Tutorials Pakistan | TechByRash',
  desc:'Watch free TechByRash video tutorials on SEO, WordPress, AI tools and YouTube growth. Tap a thumbnail to watch on YouTube, or follow @techbyrash on TikTok.',
  h1:'SEO &amp; WordPress tutorials, <em>free on YouTube.</em>',
  intro:'Free SEO and WordPress tutorials in Pakistan from @TechByRash, made for small business owners, students and creators. Filter by topic and tap a thumbnail to watch on YouTube.',
  img:'/assets/img-a43d1c841ed8.webp',
  alt:'SEO and WordPress video tutorials by TechByRash — creator filming a tutorial for YouTube',
  cap:'<b>Learn free, grow faster.</b> New tutorials on YouTube, short tips on TikTok @techbyrash.',
  type:'CollectionPage',render:renderVideos},
 reviews:{crumb:'Reviews',kw:'TechByRash Google reviews',kws:['5 star Google reviews','SEO reviews Pakistan','digital marketing reviews','verified client reviews'],
  title:'TechByRash Google Reviews — 5.0 Rating, 14 Reviews',
  desc:'Read all 14 TechByRash Google reviews — 5.0 rating with reviewer photos and real words from clients in Pakistan. Verify them on Google, then get a free audit.',
  h1:'Rated 5.0 on Google, <em>reviewed by real clients.</em>',
  intro:'These TechByRash Google reviews — fourteen verified reviews for our SEO, website design and digital marketing work — shown exactly as posted, with a direct link to verify on Google.',
  img:'/assets/img-904859ae07c6.webp',
  alt:'TechByRash Google reviews — smartphone showing five gold stars and verified client review cards',
  cap:'<b>5.0 from 14 reviews.</b> Every card below links back to our live Google profile.',
  type:'CollectionPage',render:renderReviews},
 about:{crumb:'About',kw:'digital marketing agency in Dera Ghazi Khan',kws:['about TechByRash','Rashid Azam web developer','SEO specialist in Pakistan','website design Dera Ghazi Khan'],
  title:'About TechByRash — Digital Marketing in DG Khan, Pakistan',
  desc:'About TechByRash, a digital marketing agency in Dera Ghazi Khan founded by Rashid Azam. Websites, SEO, ads and YouTube growth — meet the founder today.',
  h1:'About TechByRash, <em>honest digital growth.</em>',
  intro:'TechByRash is a digital marketing agency in Dera Ghazi Khan helping small businesses across Pakistan get found on Google — and turn searches into calls and WhatsApp enquiries.',
  img:'/assets/img-277b15331b37.webp',
  alt:'About TechByRash — digital marketing studio workspace in Dera Ghazi Khan, Pakistan at dusk',
  cap:'<b>Based in Dera Ghazi Khan.</b> Working with small businesses across Pakistan, Mon–Sat 9 AM–9 PM.',
  type:'AboutPage',render:renderAbout},
 contact:{crumb:'Contact',kw:'contact TechByRash for a free audit',kws:['free SEO audit Pakistan','free website audit','WhatsApp digital marketing help','contact SEO expert Pakistan'],
  title:'Contact TechByRash — Free Website & SEO Audit in Pakistan',
  desc:'Contact TechByRash in Dera Ghazi Khan for a free website and SEO audit. Call or WhatsApp +92 327 6434422, Mon–Sat 9 AM–9 PM, or send the audit form.',
  h1:'Contact TechByRash for a <em>free, honest audit.</em>',
  intro:'Contact TechByRash for a free audit: call, WhatsApp, or send the free audit form. We reply during working hours with what we found and what we would fix first — no spam, no obligation.',
  img:'/assets/img-825c8e132c69.webp',
  alt:'Contact TechByRash for a free website and SEO audit — smartphone chat on a navy desk',
  cap:'<b>One WhatsApp thread.</b> Audit, plan and updates — all in one simple conversation.',
  type:'ContactPage',render:renderContact}
};

function bindPage(key){
 if(key==='videos'){
  var chips=container.querySelectorAll('[data-pfilter]');
  var cards=container.querySelectorAll('#pageVideoGrid .vcard');
  chips.forEach(function(chip){
   chip.addEventListener('click',function(){
    chips.forEach(function(c){c.classList.remove('active');});
    chip.classList.add('active');
    var f=chip.getAttribute('data-pfilter');
    cards.forEach(function(card){
     var cats=(card.getAttribute('data-cat')||'').split(' ');
     card.classList.toggle('hide',!(f==='all'||cats.indexOf(f)!==-1));
    });
   });
  });
 }
 if(key==='reviews'){
  container.querySelectorAll('.gr-readmore').forEach(function(btn){
   btn.addEventListener('click',function(){
    var p=btn.previousElementSibling;
    var open=p.classList.toggle('open');
    btn.textContent=open?'Read less':'Read more';
    btn.setAttribute('aria-expanded',open?'true':'false');
   });
  });
 }
 if(key==='contact'){
  var form=document.getElementById('contactForm');
  if(form){
   if(pendingService){var sel0=document.getElementById('cService');if(sel0)sel0.value=pendingService;pendingService=null;}
   form.addEventListener('submit',function(ev){
    ev.preventDefault();
    var name=document.getElementById('cName').value.trim();
    var business=document.getElementById('cBusiness').value.trim();
    var link=document.getElementById('cLink').value.trim();
    var service=document.getElementById('cService').value;
    var msg=document.getElementById('cMsg').value.trim();
    document.getElementById('cf-name').classList.toggle('invalid',!name);
    document.getElementById('cf-service').classList.toggle('invalid',!service);
    if(!name){document.getElementById('cName').focus();return;}
    if(!service){document.getElementById('cService').focus();return;}
    var lines=['Assalam o Alaikum, mujhe Free Audit chahiye.','Name: '+name];
    if(business)lines.push('Business: '+business);
    if(link)lines.push('Website / Google link: '+link);
    lines.push('Service: '+service);
    if(msg)lines.push('Message: '+msg);
    window.open('https://wa.me/923276434422?text='+encodeURIComponent(lines.join('\n')),'_blank');
   });
   ['cName','cService'].forEach(function(id){
    document.getElementById(id).addEventListener('input',function(){this.closest('.field').classList.remove('invalid');});
   });
  }
 }
}

function mainPageSchema(key,p,faqs){
 var url='/'+key;
 var graph=[
  {'@type':p.type,'name':p.title,'description':p.desc,'url':url,'image':p.img,'inLanguage':'en-PK',
   'isPartOf':{'@type':'WebSite','name':'TechByRash','url':'#top'},
   'about':PROVIDER},
  {'@type':'BreadcrumbList','itemListElement':[
   {'@type':'ListItem','position':1,'name':'Home','item':'#top'},
   {'@type':'ListItem','position':2,'name':p.crumb,'item':url}]},
  {'@type':'FAQPage','mainEntity':faqs.map(function(f){return {'@type':'Question','name':f[0],'acceptedAnswer':{'@type':'Answer','text':f[1]}};})}
 ];
 if(key==='about'){
  graph.push({'@type':'Person','name':'Rashid Azam','jobTitle':'Web Developer & SEO Specialist','image':'/assets/img-7607577baf5f.webp',
   'worksFor':{'@type':'ProfessionalService','name':'TechByRash'},
   'url':'https://rashidazam.me','sameAs':['https://rashidazam.me','https://www.youtube.com/@TechByRash','https://www.tiktok.com/@techbyrash'],
   'address':{'@type':'PostalAddress','addressLocality':'Dera Ghazi Khan','addressRegion':'Punjab','addressCountry':'PK'}});
 }
 if(key==='videos'){
  graph.push({'@type':'ItemList','name':'TechByRash video tutorials','itemListElement':VIDEOS.map(function(v,i){
   return {'@type':'ListItem','position':i+1,'item':{'@type':'VideoObject','name':v.title,
    'description':v.title+' — free tutorial by TechByRash on YouTube.',
    'thumbnailUrl':v.img,'contentUrl':'https://www.youtube.com/watch?v='+v.id,
    'embedUrl':'https://www.youtube.com/embed/'+v.id}};
  })});
 }
 if(key==='reviews'){
  graph.push({'@type':'ProfessionalService','name':'TechByRash','telephone':'+923276434422',
   'aggregateRating':{'@type':'AggregateRating','ratingValue':'5.0','reviewCount':'14'},
   'review':REVIEWS.filter(function(r){return r.t;}).map(function(r){
    return {'@type':'Review','author':{'@type':'Person','name':r.n},
     'reviewRating':{'@type':'Rating','ratingValue':'5','bestRating':'5'},
     'reviewBody':r.t};
   })});
 }
 return {'@context':'https://schema.org','@graph':graph};
}

/* ---------- blog: /blog and /blog/<slug> ---------- */
var BLOG_CATS=[['all','All Articles'],['seo','SEO'],['local-seo','Local SEO'],['website','Website'],['ads','Ads'],['youtube','YouTube']];
var BLOG_INDEX={
 title:'Blog — SEO, Website & Marketing Guides | TechByRash',
 desc:'Practical SEO, local SEO, website design, ads and YouTube growth guides for small businesses in Pakistan by Rashid Azam. Read the latest articles free.',
 kw:'digital marketing blog Pakistan',
 kws:['SEO guides Pakistan','local SEO tips','Google Business Profile guide','website design tips','YouTube SEO guide'],
 img:'/assets/img-277b15331b37.webp',
 alt:'TechByRash blog — SEO, website design and digital marketing guides for small businesses in Pakistan'
};
var POSTS=[
{
 slug:'rank-on-google-maps-local-seo-pakistan',cat:'local-seo',catLabel:'Local SEO',
 title:'How to Rank on Google Maps: A Local SEO Guide for Small Businesses in Pakistan',
 seoTitle:'How to Rank on Google Maps in Pakistan | Local SEO Guide',
 desc:'Learn how to rank on Google Maps in Pakistan with local SEO: claim your profile, choose categories, earn reviews and stay consistent. Read the full guide.',
 kw:'how to rank on Google Maps in Pakistan',
 kws:['local SEO Pakistan','Google Maps ranking','local SEO for small business','near me searches','Google Business Profile ranking'],
 date:'2026-12-20',dateLabel:'20 December 2026',read:'7 min read',
 img:'/assets/img-39a6f33bc1ae.webp',
 alt:'How to rank on Google Maps in Pakistan — phone showing a city map with a gold location pin outside a local shop',
 excerpt:'When a customer searches for your service plus your city, Google shows the map results first. Here is how local SEO decides who gets that call — and the steps that genuinely move you up.',
 service:'local-seo-gmb',related:['google-business-profile-optimization-checklist','get-more-google-reviews'],
 intro:[
 'When someone in your city searches for a clinic, a repair service or a shop, Google usually shows three businesses on a map before any website. Those three spots get most of the calls, direction requests and WhatsApp messages. Learning how to rank on Google Maps in Pakistan is therefore one of the highest-value things a small business owner can do — and most of it is free.',
 'This guide explains how Google decides the map rankings, then walks through the exact steps we use at TechByRash: claiming your profile, choosing the right category, earning genuine reviews, and keeping your details consistent everywhere. No tricks, no bought reviews, nothing that risks your listing.'],
 body:[
 {h:'How Google Maps ranking actually works'},
 {p:'Google has explained its local ranking system openly. Three things matter: <strong>relevance</strong> (how well your profile matches what the person searched), <strong>distance</strong> (how close your business is to the searcher or the area they named) and <strong>prominence</strong> (how well known and trusted your business looks online, judged by reviews, ratings and mentions).'},
 {p:'You cannot change distance — a shop in Dera Ghazi Khan will not outrank a shop in Lahore for a Lahore searcher, and that is fair. But relevance and prominence are largely in your control. A complete profile with the right category wins relevance. A steady flow of genuine reviews, real photos and consistent details wins prominence. That is the whole game, and it is why local SEO rewards honest, complete information rather than clever shortcuts.'},
 {h:'Step 1: Claim and verify your Google Business Profile'},
 {p:'Your Google Business Profile is the free listing that appears on Google Maps and in local search results. Before creating anything, search Google Maps for your business name — many Pakistani businesses already have an unclaimed listing created from old directory data. Claim that listing instead of making a duplicate, because duplicates split your reviews and confuse Google.'},
 {p:'Verification proves to Google that you really run the business. Google offers different methods depending on the business — phone, email, postcard or a short video showing your signboard, premises and proof you operate there. Use your real signboard name exactly as customers see it. Do not add keywords like “best” or your city into the business name; that breaks Google’s guidelines and can get the profile suspended.'},
 {h:'Step 2: Choose the right primary category'},
 {p:'Your primary category is the strongest relevance signal on your profile. Pick the most specific category that describes your main work — “dental clinic” rather than “clinic”, “women’s clothing store” rather than “store”. Then add secondary categories only for services you genuinely offer.'},
 {p:'A simple test: search Google for your main service plus your city, open the businesses that rank in the map pack, and note which categories they use. If every competitor uses a category you have not selected, that is a clue — as long as it honestly describes your business. Category stuffing with services you do not provide backfires through bad reviews and possible suspension.'},
 {h:'Step 3: Complete every field, and keep it identical everywhere'},
 {p:'Google says businesses with complete, accurate information are more likely to show in local results. Fill in everything: address or service areas, phone number that is answered in working hours, opening hours including Friday breaks and holiday hours, website link, services with short descriptions, and a business description written for customers with your city and main services mentioned naturally.'},
 {p:'Then keep your name, address and phone number — your NAP — identical on your website, Facebook page and any directory listing. Small differences, like an old phone number on one site and a new one on Google, make Google less confident about which details are true. Consistency is quiet work, but it directly supports your ranking. Our <a href="/blog/google-business-profile-optimization-checklist">Google Business Profile optimization checklist</a> covers every field in order.'},
 {h:'Step 4: Add real photos and keep the profile active'},
 {p:'Customers decide with their eyes. Upload clear, real photos of your shop front and signboard, the inside, your team at work and finished jobs. Stock photos do not build the same trust, and Google prefers photos from the business and its customers.'},
 {p:'Keep the profile alive with a Google post every week or two — an offer, a new service, a seasonal reminder — each with a photo and a clear next step like calling or messaging on WhatsApp. An active profile looks like an open, healthy business to both Google and customers. Also check your map pin: many businesses sit inside plazas and markets where the pin lands on the wrong street, sending customers (and ranking signals) to the wrong place.'},
 {h:'Step 5: Earn genuine reviews, steadily'},
 {p:'Reviews are the heart of prominence. More genuine reviews and a healthy average rating help your position, and the words customers use in reviews also help Google understand what you do. The honest way to grow them is simple: after a completed job, thank the customer by name on WhatsApp and send your Google review link with a polite request.'},
 {p:'Never buy reviews or offer a discount in exchange for one. Fake and incentivised reviews break Google’s rules, get filtered or removed, and can put the whole profile at risk. Reply to every review you receive — a short, polite thank-you, and a calm, helpful response to any criticism. We explain the full system in <a href="/blog/get-more-google-reviews">how to get more Google reviews without breaking the rules</a>.'},
 {h:'Step 6: Support your profile with a local website'},
 {p:'Your website still matters for local SEO. A page for each main service, mentioning the city and areas you serve naturally, gives Google more relevance signals and gives customers somewhere to check prices, photos and contact buttons. Put your full name, address and phone in the footer, embed a map on the contact page, and make sure the site loads fast on mobile data — most local searches happen on a phone.'},
 {p:'If you serve several areas, one strong service page that names those areas honestly is better than ten thin copied pages. Quality and accuracy beat quantity here, just like everywhere else in SEO.'},
 {h:'Local SEO checklist: do these first'},
 {ul:['Search Google Maps for your business and claim the existing listing instead of creating a duplicate.','Verify the profile and use your real signboard name — no keywords stuffed into the name.','Set the most specific primary category, plus honest secondary categories.','Complete hours, phone, services, description and service areas.','Upload real photos of your front, interior, team and work.','Check the map pin sits on your actual entrance.','Ask happy customers for reviews on WhatsApp, with your review link.','Reply to every review, good or bad.','Keep name, address and phone identical on your website, Facebook and directories.','Post an update on Google every week or two.']},
 {h:'What not to do'},
 {p:'Avoid anyone who guarantees the number one spot on Google Maps — nobody controls Google’s rankings, and honest providers say so. Avoid bought reviews, keyword-stuffed business names, fake addresses and duplicate listings. These tactics sometimes appear to work for a few weeks, then the profile is filtered or suspended and the business loses the calls it had. Steady, honest local SEO compounds; shortcuts reset to zero.'},
 {p:'If you would like help, our <a href="/services/local-seo-gmb">local SEO and Google Business Profile service</a> covers the full setup — or start with the free audit and we will tell you honestly what your profile needs first.'}
 ],
 faqs:[
 ['How long does it take to rank on Google Maps in Pakistan?','There is no fixed timeline. Completing and verifying a profile can improve visibility within weeks, while building reviews and prominence usually takes a few months of steady work. Competition in your city and category matters most.'],
 ['Is Google Business Profile free?','Yes. Creating and managing a Google Business Profile is free. You only pay if you hire someone to optimize it, run ads, or build a supporting website.'],
 ['Can I rank on Google Maps without a physical shop?','Yes. Service-area businesses — plumbers, tutors, home services — can hide their home address and list the areas they serve instead. You still need to verify the business with Google.'],
 ['Why is my business not showing on Google Maps?','Common reasons: the profile is not verified, the primary category does not match the search, details are incomplete, the pin is in the wrong place, or competitors simply have stronger reviews and prominence. A profile audit identifies which one applies.'],
 ['Do reviews really affect Google Maps ranking?','Yes. Google states that more reviews and positive ratings can help local ranking, and reviews also influence which business the customer chooses. Genuine, steady reviews matter; bought reviews break the rules.']]
},
{
 slug:'google-business-profile-optimization-checklist',cat:'local-seo',catLabel:'Local SEO',
 title:'Google Business Profile Optimization: The Complete Checklist',
 seoTitle:'Google Business Profile Optimization Checklist | TechByRash',
 desc:'Use this Google Business Profile optimization checklist: categories, services, photos, posts and reviews that help nearby customers find you. Start today.',
 kw:'Google Business Profile optimization',
 kws:['GMB optimization checklist','optimize Google Business Profile','Google profile setup Pakistan','local SEO checklist'],
 date:'2026-12-18',dateLabel:'18 December 2026',read:'6 min read',
 img:'/assets/img-904859ae07c6.webp',
 alt:'Google Business Profile optimization — smartphone showing five gold stars and verified customer review cards',
 excerpt:'Your Google profile is your new shop board. Work through this field-by-field checklist — categories, services, photos, posts and reviews — and turn it into a listing customers trust.',
 service:'local-seo-gmb',related:['rank-on-google-maps-local-seo-pakistan','get-more-google-reviews'],
 intro:[
 'For most local businesses, the Google Business Profile is seen by more customers than the website, the Facebook page and the physical signboard combined. Google Business Profile optimization simply means completing and improving every part of that listing so Google shows it to nearby searchers — and so those searchers choose you.',
 'This checklist goes field by field, in the order we work through a profile at TechByRash. You can do all of it yourself for free. Set aside an hour, keep your real business details beside you, and tick each item off.'],
 body:[
 {h:'Before you start: claim, verify, one profile only'},
 {p:'Search Google Maps for your business name and phone number first. If a listing already exists, claim it rather than creating a second one. Duplicates split reviews and can both rank poorly. Then complete Google’s verification — by phone, email, postcard or video, depending on what Google offers your business. An unverified profile cannot be fully managed and rarely ranks well.'},
 {p:'Use your real business name exactly as it appears on your signboard. Adding keywords or your city to the name — for example turning “Khan Electronics” into “Khan Electronics Best Mobile Shop DG Khan” — violates Google’s guidelines and risks suspension. Your categories, services and description are where keywords belong.'},
 {h:'Categories: the field that decides relevance'},
 {p:'Choose the most specific primary category for your main work. This single field strongly influences which searches you appear for. Add secondary categories for other genuine services, but resist adding categories for things you do not actually do — irrelevant categories bring wrong enquiries and unhappy reviews.'},
 {ul:['Primary category = the one service most customers search for.','Secondary categories = real additional services only.','Re-check categories whenever your services change.']},
 {h:'Address, service areas and the map pin'},
 {p:'If customers visit your premises, enter the address the way locals and couriers understand it, including plaza or market names and nearby landmarks where the address fields allow. Then drag the map pin to your actual entrance — in shared plazas and markets the automatic pin is often wrong, and a wrong pin loses both customers and trust.'},
 {p:'If you travel to customers instead, set up as a service-area business: hide the home address and list the cities and areas you genuinely cover. Do not list areas you cannot realistically serve; long travel times turn into late arrivals and poor reviews.'},
 {h:'Phone, website and opening hours'},
 {p:'Use a phone number that is answered during working hours — ideally the same number everywhere your business appears online. Add your website link; if you have no website yet, that is worth fixing, because the profile plus a fast website rank better together than either alone.'},
 {p:'Set accurate opening hours, including Friday prayer breaks if you close, and update special hours for Eid and other holidays. Customers who arrive at a closed shop after Google said “open” often leave the review to prove it. If your hours change seasonally, set a reminder to update them.'},
 {h:'Services, products and description'},
 {p:'List each service separately with a short, clear description and, where sensible, a starting price or “price on request”. Service names are a natural place for the words customers search — write them the way a customer would say them, with your city mentioned where it fits naturally.'},
 {p:'Your business description should tell a new customer, in a few sentences, what you do, who you help, where you are and why people choose you. Write it for humans first. Mention your main services and city once or twice naturally; do not repeat keywords unnaturally, which reads badly and helps nobody.'},
 {h:'Photos that build trust'},
 {p:'Upload real, bright photos: the front of the shop with the signboard visible, the interior, your team at work, your products or finished jobs, and yourself if you are the face of the business. Customers compare profiles visually, and a profile with no photos looks closed or careless next to one with twenty real pictures.'},
 {p:'Add new photos regularly — finished work, new stock, seasonal displays. Fresh photos signal an active business. Avoid stock images and heavy text overlays; Google and customers both prefer the real thing.'},
 {h:'Posts, questions and answers'},
 {p:'Publish a Google post every week or two: an offer, a new arrival, a helpful tip, a holiday-hours reminder. Each post needs a photo, one clear message and one action — call, message on WhatsApp, or visit. Posts keep your profile looking alive in search results.'},
 {p:'Check the questions-and-answers area on your profile. Answer questions customers ask, and consider adding the questions you hear every week — parking, home service, payment methods — with honest answers. Wrong answers from strangers can sit there unchallenged if you never look.'},
 {h:'Reviews: ask, reply, never buy'},
 {p:'Set up a simple habit: after each completed job or sale, thank the customer on WhatsApp and send your Google review link with a polite request. Steady genuine reviews are one of the strongest trust and ranking signals a local business can earn.'},
 {p:'Reply to every review. Thank happy customers by name and mention the service, which also helps future readers. For criticism, stay calm, apologise for the experience, explain briefly and offer to fix it offline. Never buy reviews or trade discounts for them — that breaks Google’s rules and can cost you the profile. Our guide on <a href="/blog/get-more-google-reviews">getting more Google reviews the right way</a> has message templates you can copy.'},
 {h:'Keep details consistent everywhere'},
 {p:'Your name, address and phone number should read identically on Google, your website footer, Facebook page and any directory. When details conflict, Google trusts the listing less. Whenever your number or hours change, update every place the same week.'},
 {p:'Finally, look at your profile insights monthly: how people found you, how many called, asked for directions or tapped your website. Those numbers tell you whether the checklist is working far better than guessing. For the bigger picture, read <a href="/blog/rank-on-google-maps-local-seo-pakistan">how Google Maps ranking works</a> — and if you want it done for you, see our <a href="/services/local-seo-gmb">local SEO and Google Business Profile service</a>.'}
 ],
 faqs:[
 ['What is Google Business Profile optimization?','It means completing and improving every part of your Google listing — categories, services, hours, photos, posts, description and reviews — so Google shows your business to nearby searchers and customers trust what they see.'],
 ['How often should I update my Google profile?','Post an update every week or two, add fresh photos regularly, reply to reviews as they arrive, and update hours immediately whenever they change, including holidays.'],
 ['Can I optimize my profile without a website?','Yes, the profile works on its own. But a fast website with service pages supports your ranking and gives customers more confidence, so the two together perform better.'],
 ['Why was my Google profile suspended?','Common causes include keywords stuffed into the business name, a fake or virtual address, duplicate listings, or bought reviews. Fix the issue to match Google’s guidelines, then request reinstatement through Google.'],
 ['Should I add prices to my Google services?','Where prices are fixed or have a clear starting point, adding them helps customers decide and reduces time-wasting calls. For variable work, describe what affects the price instead.']]
},
{
 slug:'on-page-seo-checklist',cat:'seo',catLabel:'SEO',
 title:'On-Page SEO Checklist: 15 Things Every Page Needs',
 seoTitle:'On-Page SEO Checklist — 15 Essentials | TechByRash',
 desc:'Use this on-page SEO checklist on every page: intent, titles, headings, content, internal links, images and meta descriptions. Check your page now.',
 kw:'on-page SEO checklist',
 kws:['on-page SEO services','title tag optimization','internal linking SEO','meta description checklist','SEO content checklist'],
 date:'2026-12-16',dateLabel:'16 December 2026',read:'6 min read',
 img:'/assets/img-10763c41f10e.webp',
 alt:'On-page SEO checklist — search analytics dashboard with a rising gold graph on a laptop',
 excerpt:'Ranking starts on the page itself. These 15 on-page SEO essentials — intent, titles, headings, links, images and more — are what we check on every page before anything else.',
 service:'seo',related:['technical-seo-basics','rank-on-google-maps-local-seo-pakistan'],
 intro:[
 'On-page SEO is everything you control on the page itself: the words, headings, links and structure that tell Google what the page is about and tell visitors they are in the right place. Before chasing backlinks or advanced tactics, every important page on your website should pass this on-page SEO checklist.',
 'Work through these 15 items for each service page, product page and blog post. None of them requires special software — just care, and writing for your customer first.'],
 body:[
 {h:'1. One clear search intent per page'},
 {p:'Every page should answer one main search. A page trying to rank for website design, SEO and ads at the same time usually ranks for none of them. Decide the one question the page answers, who is asking it, and what they should do next — call, message on WhatsApp, or read the next page.'},
 {h:'2. A primary keyword chosen from real searches'},
 {p:'Pick the phrase customers actually type, including your city where relevant — “SEO services in Pakistan” rather than industry jargon. Check Google’s suggestions as you type, and look at the pages already ranking: they show you the intent Google expects. One primary keyword per page, supported by natural related phrases.'},
 {h:'3. A title tag that earns the click'},
 {p:'The title tag is your headline in Google results. Put the primary keyword near the start, keep it readable, and make it specific to the page — every page needs its own unique title. Write it like an honest promise the page then keeps; misleading titles get clicks that bounce straight back.'},
 {h:'4. A meta description that sells the visit'},
 {p:'The meta description does not directly rank the page, but it strongly affects whether searchers click. Summarise the benefit in one or two sentences, include the keyword naturally, and end with a gentle next step. Unique for every page, written for humans.'},
 {h:'5. One H1 that matches the promise'},
 {p:'Each page gets exactly one H1 heading, closely matching the title tag and containing the primary keyword naturally. If a visitor reads only the H1, they should immediately know they found what they searched for.'},
 {h:'6. H2 and H3 headings that structure the answer'},
 {p:'Break the content into sections with descriptive H2 headings, and sub-points with H3s. Headings help readers scan, help Google understand the page, and are a natural place for related keywords and questions customers ask. Never use headings just to make text big.'},
 {h:'7. Content that genuinely answers the question'},
 {p:'Cover the topic properly: what it is, who it helps, how it works, what it costs or what affects cost, and common questions. Thin pages that say little rarely rank against pages that help. Write in simple language your customer uses — and if you serve a city, say so naturally in the content.'},
 {h:'8. The keyword used naturally, not stuffed'},
 {p:'Use your primary keyword in the title, H1, opening paragraph and a heading or two where it fits. After that, write naturally with related words. Repeating the exact phrase in every sentence reads badly, annoys visitors and can hurt rather than help.'},
 {h:'9. Internal links to related pages'},
 {p:'Link each page to the related services and articles a reader would want next, using descriptive link text — “our local SEO service”, not “click here”. Internal links spread authority around your site, help Google discover pages, and keep visitors moving toward contacting you. This article links to our <a href="/services/seo">SEO services</a> and to the <a href="/blog/technical-seo-basics">technical SEO basics</a> guide for exactly that reason.'},
 {h:'10. Images with descriptive file names and alt text'},
 {p:'Rename image files before uploading — “seo-services-pakistan.webp” tells Google more than “IMG_2041.jpg”. Add honest alt text describing the image, including the keyword only where it truly fits. Compress images so they do not slow the page, and use modern formats like WebP where possible.'},
 {h:'11. A clean, readable URL'},
 {p:'Short URLs with real words — /services/seo/ rather than /page?id=482 — are easier to share, trust and remember. Include the main keyword where natural, use hyphens between words, and avoid changing URLs after pages are indexed unless you redirect them properly.'},
 {h:'12. Fast loading on mobile data'},
 {p:'Most of your visitors are on phones. If the page takes too long to appear, they leave before reading a word — and Google notices. Compress images, avoid heavy page builders and sliders, and test on a mid-range Android phone, not just your office computer. Our <a href="/blog/wordpress-website-speed">WordPress speed guide</a> covers the fixes.'},
 {h:'13. Clear contact actions'},
 {p:'Ranking without enquiries is a missed opportunity. Every service page should make the next step obvious: a WhatsApp button, a tap-to-call number, and a short form. In Pakistan especially, WhatsApp is where enquiries actually happen — make it one tap away.'},
 {h:'14. Trust signals on the page'},
 {p:'Show real reviews, real photos, your location and working hours. Mention genuine experience without inventing numbers. Visitors compare you with the next result in seconds; visible proof — like a verified Google rating — is often what earns the call.'},
 {h:'15. Freshness and accuracy'},
 {p:'Review important pages every few months. Update prices or processes that changed, add new questions customers keep asking, and remove anything no longer true. Accurate, maintained pages hold rankings far better than pages published and forgotten.'},
 {h:'The checklist, in one view'},
 {ul:['One search intent and one primary keyword per page.','Unique title tag and meta description, keyword near the start.','One H1; descriptive H2 and H3 structure.','Helpful, complete content in the customer’s language.','Natural keyword use — never stuffed.','Internal links with descriptive anchor text.','Descriptive image names, alt text and compressed files.','Clean URL, fast mobile loading, obvious WhatsApp and call actions.','Real trust signals and regularly updated information.']},
 {p:'Pass these 15 checks and your pages give Google every reason to rank them — and visitors every reason to contact you. If you would rather have it done properly across your whole site, our <a href="/services/seo">on-page SEO services</a> start with a free audit of exactly these items.'}
 ],
 faqs:[
 ['What is on-page SEO?','On-page SEO is the work done on a web page itself — content, headings, title tags, internal links, images and structure — so search engines understand the page and visitors find it useful.'],
 ['How many keywords should one page target?','One primary keyword, supported by closely related phrases that appear naturally in good content. Targeting many unrelated keywords on one page usually weakens all of them.'],
 ['Does the meta description affect ranking?','Not directly, but a clear, benefit-led meta description earns more clicks from the same ranking position, which means more visitors and enquiries.'],
 ['How long should a service page be?','Long enough to answer the customer’s questions completely — what you offer, who it helps, how it works and common questions. Helpfulness matters more than a word count.'],
 ['How often should I update my pages?','Review key pages every few months, and update immediately when services, prices, hours or contact details change.']]
}
];
POSTS.push(
{
 slug:'technical-seo-basics',cat:'seo',catLabel:'SEO',
 title:'Technical SEO Basics: Fix the Issues That Block Rankings',
 seoTitle:'Technical SEO Basics — Fix Ranking Blockers | TechByRash',
 desc:'Technical SEO basics for small business websites: indexing, sitemaps, speed, mobile usability and Search Console checks. Fix your ranking blockers now.',
 kw:'technical SEO basics',
 kws:['technical SEO services','SEO audit checklist','Google Search Console setup','website indexing problems','Core Web Vitals basics'],
 date:'2026-12-14',dateLabel:'14 December 2026',read:'6 min read',
 img:'/assets/img-186e34d632c7.webp',
 alt:'Technical SEO basics — website SEO audit dashboard showing indexing and speed issues to fix',
 excerpt:'Great content cannot rank if Google cannot crawl, index or load your pages. These technical SEO basics find and fix the blockers hiding under otherwise good websites.',
 service:'seo',related:['on-page-seo-checklist','wordpress-website-speed'],
 intro:[
 'Technical SEO sounds intimidating, but the basics are simple: can Google find your pages, understand them, load them quickly on a phone, and trust that they are the right version to show? When any of those answers is no, even excellent content struggles to rank.',
 'This guide covers the technical checks we run first in a TechByRash audit, in plain language. Work through them in order — the early items block everything else if they are broken.'],
 body:[
 {h:'First: can Google index your pages at all?'},
 {p:'Indexing means Google has stored your page and can show it in results. Pages get blocked accidentally all the time: a “discourage search engines” setting left on after development, a noindex tag copied from a staging site, or a robots.txt file blocking the whole website. The result is a site that exists but is invisible.'},
 {p:'Check by searching Google for your domain name, and better, by opening Google Search Console — Google’s free tool for site owners — and reviewing the Pages report. It lists which pages are indexed and, importantly, why others are not. Fixing one accidental block can matter more than months of content work.'},
 {h:'Set up Google Search Console and Analytics properly'},
 {p:'Search Console shows how Google sees your site: search queries, clicks, indexing problems, mobile usability issues and manual penalties. Analytics shows what visitors do after arriving. Both are free, and running a website without them is driving with the dashboard covered.'},
 {p:'Verify your domain in Search Console, submit your sitemap (below), and check the reports monthly. When Google reports an error, it usually tells you exactly which pages are affected — that turns vague SEO worry into a concrete fix list.'},
 {h:'Sitemap and robots.txt: the map and the signposts'},
 {p:'An XML sitemap lists the pages you want Google to find. Most WordPress SEO plugins generate one automatically — submit its address in Search Console so new pages are discovered quickly. Keep the sitemap clean: only real, indexable pages belong in it, not login pages or duplicates.'},
 {p:'The robots.txt file tells search engines which areas to avoid, like admin screens. It is powerful and dangerous in equal measure: one wrong line can block your entire site. Never edit it unless you understand each rule, and never use it to hide pages you actually want ranked.'},
 {h:'One page, one address: duplicates and canonicals'},
 {p:'The same content reachable at several addresses — with and without www, with tracking parameters, or copied across category pages — splits ranking signals and confuses Google about which version to show. A canonical tag tells Google the preferred version of a page. Good SEO plugins add these automatically; the technical job is making sure they point to the right addresses.'},
 {p:'Relatedly, every page should load over HTTPS with a valid SSL certificate — the padlock in the browser. Browsers warn visitors away from non-secure sites, and Google treats HTTPS as a basic expectation.'},
 {h:'Redirects: never leave a dead end'},
 {p:'When a page moves or is deleted, visitors and Google following old links should land somewhere useful. A 301 redirect sends them permanently to the closest matching page. Without redirects, old bookmarks, shared links and Google results lead to 404 error pages — lost customers and lost ranking value.'},
 {p:'After any redesign or URL change, list the old important pages and redirect each one. Also fix internal links pointing to dead pages; Search Console and free crawling tools will find them for you.'},
 {h:'Speed and Core Web Vitals'},
 {p:'Google measures real loading experience — how fast the main content appears, how quickly the page responds to taps, and whether elements jump around while loading. Slow, shifting pages frustrate phone users and can hold back rankings, especially against faster competitors.'},
 {p:'The usual culprits are oversized images, heavy page builders, too many plugins and cheap, overloaded hosting. Our <a href="/blog/wordpress-website-speed">WordPress website speed guide</a> walks through the fixes step by step. Test your key pages with Google’s PageSpeed Insights and fix the largest issues first rather than chasing a perfect score.'},
 {h:'Mobile usability is not optional'},
 {p:'Google indexes the mobile version of your site, and most Pakistani customers browse on phones. Text must be readable without zooming, buttons big enough to tap, and nothing important hidden behind hover menus that touch screens cannot use. Test every important page on a real mid-range Android phone over mobile data — that is your customer’s actual experience.'},
 {h:'Structure Google can understand'},
 {p:'Clean heading structure, descriptive URLs and internal links are covered in our <a href="/blog/on-page-seo-checklist">on-page SEO checklist</a>, but they have a technical side too: headings should follow a logical order, important pages should be reachable within a few clicks from the homepage, and no important page should be orphaned with no links pointing to it.'},
 {p:'Structured data (schema markup) is code that labels your content for Google — your business details, reviews, FAQs, articles. Added correctly, it helps Google understand the page and can earn richer search listings. Added with fake reviews or invented ratings, it can earn a penalty instead. Honest schema only.'},
 {h:'Technical SEO checklist'},
 {ul:['Search Console verified; Pages report checked for indexing blocks.','No accidental noindex or robots.txt block on important pages.','XML sitemap submitted and containing only real pages.','HTTPS active across the whole site.','Canonical tags pointing to the preferred version of each page.','Old URLs redirected with 301s; no important 404s.','PageSpeed issues on key pages identified and largest fixed.','Mobile usability checked on a real phone.','Important pages linked internally; no orphans.','Honest schema markup for business, FAQ and article content.']},
 {p:'Fix these basics and your content finally gets a fair chance to rank. If you want the checks run for you, our <a href="/services/seo">technical SEO services</a> begin with a free audit that lists every blocker in simple words.'}
 ],
 faqs:[
 ['What is technical SEO?','Technical SEO is the work that helps search engines crawl, index and load your website correctly — indexing settings, sitemaps, speed, mobile usability, redirects and structured data.'],
 ['How do I know if Google has indexed my pages?','Open Google Search Console and check the Pages report, or search Google for your domain. Search Console also explains why specific pages are excluded.'],
 ['Is Google Search Console free?','Yes. Search Console and Google Analytics are both free tools from Google, and every business website should have them set up.'],
 ['Can technical problems really stop a good page ranking?','Yes. If a page is blocked from indexing, loads very slowly on mobile, or competes with duplicate versions of itself, strong content alone rarely overcomes that.'],
 ['How often should I check technical SEO?','Review Search Console monthly, and run a fuller check after any redesign, migration or URL change.']]
},
{
 slug:'get-more-google-reviews',cat:'local-seo',catLabel:'Local SEO',
 title:'How to Get More Google Reviews (Without Breaking Google’s Rules)',
 seoTitle:'How to Get More Google Reviews the Right Way | TechByRash',
 desc:'Get more Google reviews honestly: when to ask, WhatsApp templates, review links and replies — without breaking Google rules. Copy the templates today.',
 kw:'how to get more Google reviews',
 kws:['Google reviews for small business','ask customers for reviews','Google review link','reply to Google reviews'],
 date:'2026-12-12',dateLabel:'12 December 2026',read:'5 min read',
 img:'/assets/img-367ba09fc53e.webp',
 alt:'How to get more Google reviews — business owner messaging a happy customer on WhatsApp to request a review',
 excerpt:'Reviews decide who gets the call on Google Maps. Here is the honest system — timing, WhatsApp templates and replies — that grows genuine reviews steadily and safely.',
 service:'local-seo-gmb',related:['rank-on-google-maps-local-seo-pakistan','google-business-profile-optimization-checklist'],
 intro:[
 'Put two similar businesses side by side on Google Maps and customers pick the one with more, better reviews almost every time. Reviews also help your ranking, because Google treats them as a sign of prominence and trust. So learning how to get more Google reviews — honestly — is essential local marketing.',
 'The good news: you do not need tricks. You need a simple habit, applied after every job. This guide shows when to ask, what to say on WhatsApp, and the lines you must never cross.'],
 body:[
 {h:'Why reviews matter so much'},
 {p:'Google has confirmed that review count and ratings can influence local ranking. Just as importantly, reviews influence the human decision: a profile with a healthy rating and recent, detailed reviews looks alive and trustworthy next to a silent competitor. The words customers use — mentioning your service and city — also help Google understand what your business does.'},
 {p:'Recent reviews matter too. A profile whose last review was two years ago looks closed, however good the rating. A steady trickle of genuine reviews beats a one-time burst every time, for both ranking and trust.'},
 {h:'The golden rule: ask happy customers, at the right moment'},
 {p:'Most satisfied customers never think of leaving a review — not from ill will, just because life is busy. Your job is to make it easy at the moment they are happiest: right after the repair works, the order arrives, the haircut is fresh, or they say thank you.'},
 {p:'Ask personally, by name, and make it a favour rather than a demand. In Pakistan, WhatsApp is the natural channel: a short message with your direct Google review link, sent while the good experience is fresh. One polite reminder a few days later is fine; repeated chasing is not.'},
 {h:'Get your direct review link'},
 {p:'From your Google Business Profile dashboard you can copy a short link that opens the review form directly — the customer taps, picks stars, writes a line, done. Every extra step you remove doubles the chance they finish. Save the link in your phone’s notes and in a WhatsApp quick reply so asking takes seconds.'},
 {p:'You can also print the link as a QR code for your counter, receipts or packaging. Customers scan while they wait, when the experience is right in front of them.'},
 {h:'Message templates you can copy'},
 {p:'Keep messages short, warm and specific. For example:'},
 {ul:['“Assalam o Alaikum Ahmed bhai, thank you for choosing us today. If you are happy with the service, a short Google review would really help our small business: [your review link]”','“Thank you for your order! If everything arrived well, we would be grateful for a Google review here: [your review link]. It takes less than a minute.”','Reminder, once only: “Just a gentle reminder about the review link I sent — no pressure at all, and thank you again for your business.”']},
 {p:'Notice what these messages do not do: they do not tell the customer what to write, do not ask only for five stars, and offer nothing in return. That keeps you safely inside Google’s rules.'},
 {h:'What breaks Google’s rules'},
 {p:'Google’s review policies are clear, and breaking them can get reviews removed or the profile suspended:'},
 {ul:['Buying reviews, or paying anyone to write them.','Offering discounts, gifts or free items in exchange for a review.','Asking only happy customers while hiding the option from unhappy ones — selective asking, sometimes called review gating.','Writing reviews for your own business, or asking staff and family to pose as customers.','Setting up a review station on your premises where customers review on your device.']},
 {p:'If an agency offers to “arrange” fifty five-star reviews, walk away. The short-term shine is not worth losing the profile your customers actually find you through.'},
 {h:'Reply to every review'},
 {p:'Replies are read by future customers as much as by the reviewer. Thank positive reviewers by name and mention the service — “Thank you, Fatima, glad the AC service in DG Khan went well” — which reads warmly and quietly reinforces what you do.'},
 {p:'For a negative review, stay calm and professional: apologise for the experience, state briefly what happened from your side without arguing, and invite them to contact you so you can put it right. A thoughtful reply to criticism often builds more trust than the five-star reviews around it. Never offer payment or discounts to change or remove a review.'},
 {h:'Turn reviews into a system'},
 {ul:['Copy your direct Google review link into WhatsApp quick replies.','Ask after every completed job or delivered order, while satisfaction is fresh.','Send one polite reminder maximum.','Add a QR code at the counter and on receipts.','Reply to every review within a day or two.','Review your rating and recent reviews monthly; fix any repeated complaint at the source.']},
 {p:'Reviews grow from good service plus a consistent ask — there is no shortcut that stays safe. If you want your whole profile handled, including a review system, see our <a href="/services/local-seo-gmb">local SEO and Google Business Profile service</a>, or read <a href="/blog/rank-on-google-maps-local-seo-pakistan">how reviews fit into Google Maps ranking</a>.'}
 ],
 faqs:[
 ['Can I offer a discount for a Google review?','No. Offering discounts, gifts or anything of value in exchange for a review breaks Google’s policies and can lead to reviews being removed or the profile being suspended.'],
 ['How many reviews do I need to rank on Google Maps?','There is no magic number. What matters is a healthy rating, recent genuine reviews, and how you compare with nearby competitors. Steady growth beats a one-time burst.'],
 ['What should I do about a fake negative review?','Reply calmly and professionally, then report it to Google through your profile if it clearly violates policy — for example, from someone who was never a customer. Never pay to have it removed.'],
 ['Is it okay to ask customers on WhatsApp for reviews?','Yes. A polite personal message with your direct review link, sent after a completed job, is one of the most effective and fully legitimate ways to earn reviews in Pakistan.'],
 ['Should I reply to positive reviews too?','Yes. A short thank-you mentioning the customer’s name and the service builds trust with future readers and shows your business is active and attentive.']]
},
{
 slug:'wordpress-website-speed',cat:'website',catLabel:'Website',
 title:'WordPress Website Speed: How to Make Your Site Load Fast',
 seoTitle:'WordPress Website Speed Guide — Load Fast | TechByRash',
 desc:'Improve your WordPress website speed with image compression, caching, fewer plugins, good hosting and mobile testing. Follow the step-by-step guide.',
 kw:'WordPress website speed',
 kws:['speed up WordPress site','website loading speed','WordPress performance optimization','fast website Pakistan'],
 date:'2026-12-10',dateLabel:'10 December 2026',read:'6 min read',
 img:'/assets/img-764ec8e6bc7c.webp',
 alt:'WordPress website speed — optimized WordPress website loading quickly on a phone and laptop',
 excerpt:'A slow website loses customers before they see your offer. These practical WordPress speed fixes — images, caching, plugins, hosting — make pages load fast on real phones.',
 service:'website-design',related:['website-design-that-converts','technical-seo-basics'],
 intro:[
 'Your customer taps your link on a phone, on mobile data, possibly on a mid-range Android with a dozen apps open. If your website takes too long to show anything useful, they go back and tap your competitor instead. WordPress website speed is therefore not a technical nicety — it is lost or won enquiries.',
 'The encouraging part: most slow WordPress sites are slow for a handful of fixable reasons. Work through this guide in order, testing as you go, and your pages will feel dramatically faster.'],
 body:[
 {h:'First, measure before you change anything'},
 {p:'Run your homepage and main service page through Google’s PageSpeed Insights, which tests mobile loading and lists the biggest problems in plain terms. Note the main issues rather than obsessing over the score — a fast-feeling site for real visitors is the goal, not a perfect number.'},
 {p:'Also test the old-fashioned way: open your site on a mid-range phone over mobile data, not office Wi-Fi. That is the experience your customers actually get, and it is often a shock to owners who only check on a fast laptop.'},
 {h:'Fix your images — usually the biggest win'},
 {p:'Oversized images are the most common cause of slow WordPress sites. A photo straight from a phone camera can be several megabytes; a web page needs a fraction of that. Before uploading, resize images to the size they will display at, compress them, and use modern formats like WebP where possible.'},
 {p:'Turn on lazy loading so images below the fold load only as the visitor scrolls toward them — WordPress does much of this automatically, and good themes and caching plugins handle the rest. Give every image honest alt text while you are there; it helps accessibility and SEO at the same time.'},
 {h:'Use caching'},
 {p:'Without caching, WordPress rebuilds every page from the database for every visitor. A caching plugin stores a ready-made copy of each page and serves that instead — dramatically faster, especially on shared hosting. Install one well-regarded caching plugin, enable page caching and browser caching, and let it minify and combine files if it offers those options safely.'},
 {p:'One caching plugin only. Two caching plugins fighting each other cause strange bugs, and more plugins in general means more code loading on every page.'},
 {h:'Remove plugin and theme bloat'},
 {p:'Every plugin adds code, and some add heavy code to every page whether it is used there or not. Audit your plugin list: delete anything inactive, anything duplicated by another plugin, and anything you installed once and forgot. Page builders, sliders and social-feed widgets are frequent heavyweights — use them where they earn their place, not everywhere by default.'},
 {p:'Choose a lightweight, well-maintained theme. A theme stuffed with features you never use slows every page. And never use pirated “nulled” themes or plugins: besides being stolen, they are a common source of malware and hidden spam links that destroy both speed and trust.'},
 {h:'Hosting: the foundation speed is built on'},
 {p:'The cheapest shared hosting packs hundreds of sites onto one struggling server. If your pages are slow even after image and caching fixes, hosting is likely the ceiling. A reputable host with servers reasonably close to your visitors, modern PHP and SSD storage makes everything else you do more effective.'},
 {p:'Keep WordPress, your theme and plugins updated. Updates bring performance improvements as well as security fixes — but back up first, and update in a quiet moment rather than during your busiest sales day.'},
 {h:'Fonts, videos and third-party scripts'},
 {p:'Each custom font weight, embedded video, chat widget, map and tracking script adds loading time. Use one or two font families with only the weights you need. Embed YouTube videos as thumbnails that load the player on tap, rather than loading the full player immediately. Keep only the tracking and chat tools you actually use — every “just in case” script taxes every visitor.'},
 {h:'Speed checklist'},
 {ul:['Test key pages in PageSpeed Insights and on a real phone with mobile data.','Resize, compress and convert images to WebP; enable lazy loading.','Install one good caching plugin and enable page and browser caching.','Delete inactive and duplicate plugins; question heavy widgets.','Use a lightweight theme; never use nulled themes or plugins.','Upgrade hosting if it remains the bottleneck; keep everything updated.','Limit fonts, embeds and third-party scripts to what you truly use.','Re-test after changes and confirm forms and WhatsApp buttons still work.']},
 {p:'A fast site ranks better, converts better and simply feels more professional — which is why speed is built into our <a href="/services/website-design">website design service</a> from the first page, not bolted on later. For the wider picture, see <a href="/blog/technical-seo-basics">technical SEO basics</a>.'}
 ],
 faqs:[
 ['Why is my WordPress website so slow?','The usual causes are oversized images, no caching, too many or heavy plugins, a bloated theme, and cheap overloaded hosting. Fixing images and adding caching solves a large share of cases.'],
 ['How fast should a small business website load?','Aim for the main content to appear within a couple of seconds on a mid-range phone over mobile data. Test with PageSpeed Insights and on a real device, and fix the biggest issues first.'],
 ['Do I need a caching plugin?','For most WordPress sites, yes. Caching serves ready-made pages instead of rebuilding them for every visitor, which is one of the simplest large speed gains available.'],
 ['Will speed plugins break my website?','Reputable plugins are generally safe, but always back up before installing or changing settings, and test your forms, checkout and WhatsApp buttons afterwards.'],
 ['Does website speed affect Google ranking?','Yes. Google measures real loading experience as part of its ranking systems, and slow pages also lose visitors before they can become enquiries — a double cost.']]
}
);
POSTS.push(
{
 slug:'website-design-that-converts',cat:'website',catLabel:'Website',
 title:'Website Design That Converts: What Small Businesses Get Wrong',
 seoTitle:'Website Design That Converts — Common Mistakes | TechByRash',
 desc:'Website design that converts: clear offers, WhatsApp buttons, trust signals and mobile-first layout — plus the mistakes to avoid. Read the guide now.',
 kw:'website design that converts',
 kws:['small business website design','website conversion tips','business website mistakes','mobile friendly website design'],
 date:'2026-12-08',dateLabel:'8 December 2026',read:'6 min read',
 img:'/assets/img-089cc89ab967.webp',
 alt:'Website design that converts — premium navy and gold business website shown on laptop and phone',
 excerpt:'A beautiful website that brings no enquiries is an expensive brochure. Here is what website design that converts actually requires — and the mistakes that quietly cost small businesses customers.',
 service:'website-design',related:['wordpress-website-speed','website-cost-in-pakistan'],
 intro:[
 'Many small business websites look fine and do nothing. Visitors arrive, glance around, and leave without calling, messaging or buying. Website design that converts is not about more decoration — it is about clarity, trust and making the next step effortless, especially on a phone.',
 'Below are the mistakes we see most often in audits, and what to do instead. Fix these and the same traffic you already get starts producing enquiries.'],
 body:[
 {h:'Mistake 1: The homepage does not say what you do'},
 {p:'“Welcome to our website” tells a visitor nothing. Within the first screen, a stranger should learn what you offer, who it is for, where you are, and what to do next. A clear headline naming your service and city, one supporting sentence, and one obvious button — call or WhatsApp — outperforms any clever slogan.'},
 {p:'Test it honestly: show your homepage to someone for five seconds, hide it, and ask what the business does and how to contact it. If they hesitate, your visitors are hesitating too.'},
 {h:'Mistake 2: Contacting you takes work'},
 {p:'Every extra step between interest and contact loses people. Burying the phone number on a contact page, offering only a long form, or showing an email address nobody checks all leak enquiries. In Pakistan, WhatsApp is where business conversations happen — put a floating WhatsApp button and a tap-to-call number on every page.'},
 {p:'Forms should be short: name, service needed, message. A form that opens WhatsApp with the details pre-filled, like the free audit form on this site, removes the fear that a message vanished into a database nobody reads.'},
 {h:'Mistake 3: Designed for a desktop, suffered on a phone'},
 {p:'Most of your visitors are on phones, often mid-range Android devices on mobile data. A site designed on a large monitor with tiny text, hover menus and heavy sliders becomes painful there. Mobile-first design means readable text, big tap targets, fast loading and the contact button always within thumb reach.'},
 {p:'Speed is part of design. If the page takes too long to appear, the design never gets seen — our <a href="/blog/wordpress-website-speed">WordPress speed guide</a> covers the fixes.'},
 {h:'Mistake 4: No proof that anyone trusts you'},
 {p:'Visitors compare you with the next result in seconds, and proof decides. Show real Google reviews with names, real photos of your work and premises, your location and hours, and examples of completed projects. A verified 5.0 Google rating displayed honestly does more than a page of adjectives about being “the best”.'},
 {p:'Never invent testimonials, client logos or numbers. Apart from being dishonest, visitors sense it — and one discovered fake poisons everything else on the site.'},
 {h:'Mistake 5: Every service crammed onto one page'},
 {p:'A single page listing twelve services in two lines each convinces nobody and ranks for nothing. Each important service deserves its own page: what it includes, who it helps, how it works, common questions, and a clear contact action. Service pages are also what Google ranks for “service plus city” searches, so they serve visitors and SEO at once.'},
 {h:'Mistake 6: Talking about yourself instead of the customer'},
 {p:'“We are a leading company established with a vision of excellence” says nothing a customer can use. Rewrite around their problem: what they get, how fast, what it costs or what affects cost, and what happens after they message you. Specific, plain language converts; corporate fog does not.'},
 {h:'Mistake 7: No clear next step on any page'},
 {p:'Every page should end by answering “what now?” — message on WhatsApp for a quote, call during working hours, request the free audit. Pages that simply stop leave interested visitors to figure it out themselves, and many will not bother.'},
 {h:'What converting design looks like'},
 {ul:['First screen: what you do, for whom, where, and one clear button.','Floating WhatsApp and tap-to-call on every page; short forms.','Mobile-first layout, readable text, fast loading on real phones.','Real reviews, photos, location and hours as visible proof.','One page per important service, written for customers and search.','Plain language about benefits, process and cost factors.','A clear next step at the end of every page.']},
 {p:'None of this requires a huge budget — it requires designing around the customer instead of around the owner’s taste. That is exactly how we build in our <a href="/services/website-design">website design service</a>. If you are weighing costs first, read <a href="/blog/website-cost-in-pakistan">what actually affects website cost in Pakistan</a>.'}
 ],
 faqs:[
 ['What makes a website convert visitors into enquiries?','Clarity about what you offer, visible trust signals like real reviews, fast mobile loading, and effortless contact — especially a WhatsApp button and tap-to-call number on every page.'],
 ['Why does my website get visits but no calls?','Usually the offer is unclear, contact options are buried, the site is slow or awkward on phones, or there is no proof to trust. A short audit of these points usually finds the leak quickly.'],
 ['Should my website have a WhatsApp button?','For most Pakistani small businesses, yes. Customers prefer messaging to forms and email, and a floating WhatsApp button turns interest into a conversation in one tap.'],
 ['How many pages does a small business website need?','A homepage, one page per important service, an about page, reviews or work examples, and a contact page covers most small businesses well. Quality per page matters more than page count.'],
 ['Does design really affect Google ranking?','Indirectly, yes: mobile usability, loading speed and clear structure are part of how Google judges pages, and design that keeps visitors engaged supports the whole site.']]
},
{
 slug:'google-ads-vs-meta-ads-pakistan',cat:'ads',catLabel:'Ads',
 title:'Google Ads vs Meta Ads: Which Is Better for a Small Business in Pakistan?',
 seoTitle:'Google Ads vs Meta Ads in Pakistan | TechByRash Guide',
 desc:'Google Ads vs Meta Ads in Pakistan: intent versus interest, which platform fits your business, and how to start safely. Read the honest comparison.',
 kw:'Google Ads vs Meta Ads in Pakistan',
 kws:['Facebook ads vs Google Ads','Meta Ads Pakistan','Google Ads for small business','PPC management Pakistan'],
 date:'2026-12-06',dateLabel:'6 December 2026',read:'6 min read',
 img:'/assets/img-01fe958d8900.webp',
 alt:'Google Ads vs Meta Ads in Pakistan — laptop showing advertising campaign performance charts in a warm office',
 excerpt:'Google Ads catches people already searching; Meta Ads creates interest while people scroll. Which one deserves a small business budget first? It depends on how your customers buy.',
 service:'ads',related:['click-to-whatsapp-ads','rank-on-google-maps-local-seo-pakistan'],
 intro:[
 'Almost every business owner asks the same question before spending on ads: Google or Facebook? In the Google Ads vs Meta Ads debate there is no universal winner — the right answer depends on how your customers buy, and choosing wrong is how small budgets quietly disappear.',
 'This guide explains the real difference between the platforms, which businesses suit each, and how to start sensibly in Pakistan without paying for lessons you do not need.'],
 body:[
 {h:'The core difference: intent versus interest'},
 {p:'Google Search Ads appear when someone types a search — “AC repair in Lahore”, “dental clinic near me”. That person has a need right now and is comparing providers. Your ad catches demand that already exists.'},
 {p:'Meta Ads — Facebook and Instagram — appear while people scroll. Nobody opened Instagram planning to buy from you; your photo, video and offer have to create the interest. Meta targets by city, age, interests and behaviour, so you choose who sees the ad rather than waiting for a search.'},
 {p:'Neither is “better”. They do different jobs: Google captures demand, Meta creates it. The mistake is funding the wrong job for your business.'},
 {h:'Start with Google Ads when customers search for you'},
 {p:'If people type your service into Google when they need it, search ads put you in front of the warmest possible audience. Clinics, repair services, lawyers, movers, B2B services and anything urgent or high-value usually belong here first. Calls and form fills can be tracked back to the exact keyword, so you learn which searches actually produce customers.'},
 {p:'The catch: Google Ads need search demand. If nobody searches for what you sell — a brand-new product, a very niche offer — there is nobody to show the ad to, and Meta is the place to create that demand first. Competitive keywords also cost more per click, which makes a clear landing page and fast response essential.'},
 {h:'Start with Meta Ads when people buy what they see'},
 {p:'Clothing, food, beauty, jewellery, courses and visual products thrive on Meta, because the photo or reel does the selling. Meta is also where click-to-WhatsApp ads live — one tap and the customer is chatting with you, which suits how Pakistan actually buys. Our <a href="/blog/click-to-whatsapp-ads">click-to-WhatsApp ads guide</a> covers that format in detail.'},
 {p:'Meta clicks are often cheaper than Google clicks, but the audience is colder: more enquiries will be casual, price-checking or simply curious. Creative quality decides results — a weak photo with a vague offer wastes money however good the targeting is. Plan to refresh creative regularly, because audiences tire of seeing the same ad.'},
 {h:'A practical way to decide'},
 {ul:['Do customers search Google when they need you? Start with Google Search Ads.','Do customers buy after seeing photos, reels or offers? Start with Meta Ads.','Is the need urgent — repairs, clinics, emergencies? Google, with call buttons.','Is the product visual or impulse-driven — fashion, food, beauty? Meta, with WhatsApp.','No search demand yet for your offer? Meta first to create it.','Both true? Start with one, prove it, then add the other — do not split a small budget so thinly that neither platform can learn.']},
 {h:'Whichever you choose, fix these first'},
 {p:'Ads multiply whatever already exists. A slow landing page, a vague offer, or nobody answering WhatsApp for hours will simply make those problems more expensive. Before spending: make sure the page loads fast on mobile data, the offer fits in one clear sentence, and someone replies to enquiries quickly during working hours.'},
 {p:'Set up conversion tracking before launch — calls, WhatsApp taps and form submissions — so decisions come from enquiries, not impressions. Run campaigns in your own ad accounts, so your data, history and audiences stay yours whatever happens with any freelancer or agency.'},
 {h:'How to judge results honestly'},
 {p:'Give a campaign enough enquiries to judge — a handful of clicks proves nothing either way. Compare platforms on cost per genuine enquiry and, better, cost per sale, measured the same way on both. Beware dashboards that celebrate reach and likes while the phone stays silent; for a small business, enquiries are the metric that pays rent.'},
 {p:'No honest marketer guarantees sales from ads — your offer, price and response speed all play their part. What good management guarantees is correct setup, tracking and careful optimisation so budget is never spent blindly. That is how our <a href="/services/ads">Google and Meta Ads service</a> works, starting with a free audit of which platform fits your business.'}
 ],
 faqs:[
 ['Which is better for a small business in Pakistan, Google Ads or Meta Ads?','It depends on how customers buy. If they search Google when they need you — clinics, repairs, services — start with Google. If they buy after seeing photos and offers — clothing, food, beauty — start with Meta.'],
 ['Are Facebook ads cheaper than Google Ads?','Clicks on Meta are often cheaper, but the audience is colder, so enquiry quality varies. Judge both platforms on cost per genuine enquiry or sale, not cost per click.'],
 ['Can I run both Google and Meta Ads together?','Yes, and many businesses eventually do — Google to capture searches, Meta to create demand and retarget visitors. With a small budget, prove one platform first, then add the second.'],
 ['Do I need a website to run ads?','Meta click-to-WhatsApp ads can work without a website. Google Search Ads need a relevant, fast landing page to convert clicks into enquiries and to keep costs sensible.'],
 ['Who should own the ad account?','You should. Campaigns should run in your own Google and Meta accounts, with ad spend paid directly to the platforms, so your data and history remain yours.']]
},
{
 slug:'click-to-whatsapp-ads',cat:'ads',catLabel:'Ads',
 title:'Click-to-WhatsApp Ads: Turn Ad Clicks into Chats',
 seoTitle:'Click-to-WhatsApp Ads Guide for Pakistan | TechByRash',
 desc:'Click-to-WhatsApp ads explained for Pakistan: Facebook and Instagram setup, WhatsApp Business profile, offers, replies and tracking. Start your first ad.',
 kw:'click-to-WhatsApp ads',
 kws:['WhatsApp ads Pakistan','Facebook WhatsApp ads','Meta Ads WhatsApp leads','WhatsApp Business marketing'],
 date:'2026-12-04',dateLabel:'4 December 2026',read:'5 min read',
 img:'/assets/img-825c8e132c69.webp',
 alt:'Click-to-WhatsApp ads — smartphone showing a WhatsApp chat started from a Facebook ad',
 excerpt:'In Pakistan the sale usually closes in a chat, not a checkout. Click-to-WhatsApp ads put that chat one tap from your Facebook or Instagram ad — here is how to run them well.',
 service:'ads',related:['google-ads-vs-meta-ads-pakistan','website-design-that-converts'],
 intro:[
 'Ask Pakistani business owners where enquiries actually become sales and most will say the same word: WhatsApp. Click-to-WhatsApp ads are built for exactly that behaviour — a Facebook or Instagram ad with a button that opens a WhatsApp chat with your business, pre-filled and ready to send.',
 'Done well, they are one of the most practical ad formats for small businesses here. Done carelessly, they generate a pile of “price?” messages nobody answers. This guide covers setup, offers, replies and honest measurement.'],
 body:[
 {h:'How click-to-WhatsApp ads work'},
 {p:'You create a Meta ad — image, video or carousel — targeted by city, age and interests, and choose WhatsApp as the destination. When someone taps the button, WhatsApp opens with a starter message you define, such as “Assalam o Alaikum, I saw your ad and want details.” They tap send, and the conversation is yours.'},
 {p:'There is no website form to fill and no email to check later, which is precisely why the format suits mobile-first customers. The ad does the attracting; the chat does the selling.'},
 {h:'Set up WhatsApp Business properly first'},
 {p:'Ads send people to your WhatsApp profile, so make it worth arriving at. Use WhatsApp Business with your real business name, logo or shop photo, a clear description of what you offer, your location and working hours, and a catalogue of products or services with photos where relevant.'},
 {p:'Prepare quick replies for the questions you will get repeatedly — price, delivery areas, timings, location — so answers go out in seconds, consistently, even when you are busy. A greeting message that sets expectations (“Thanks for messaging, we reply within working hours, 9 AM–9 PM”) prevents the silence that kills enquiries.'},
 {h:'The offer and creative do the heavy lifting'},
 {p:'Because the audience was scrolling, not searching, your creative must stop the thumb: a clear photo or short video of the actual product or result, the offer stated plainly, and your city named if you serve locally. Vague ads — “best quality, contact us” — produce vague chats.'},
 {p:'Be specific enough to filter as well as attract. Mentioning the starting price, the area you deliver to, or who the offer is for reduces time-wasting messages from people who were never going to buy. A slightly higher cost per chat with far better chat quality is a good trade.'},
 {h:'Reply speed is the real conversion rate'},
 {p:'A WhatsApp enquiry is hottest in the first minutes. Someone who messaged three businesses buys from the one that answered helpfully first. During ad hours, keep notifications on and reply fast; outside hours, the greeting message should say when you will respond — and then actually respond then.'},
 {p:'In the chat, be a good salesperson in the best sense: answer the question asked, ask one clarifying question, share photos or proof, state price and next step clearly. Long voice notes and pressure tactics lose the customers the ad worked to win.'},
 {h:'Track chats to sales, honestly'},
 {p:'Meta reports how many chats started, but the sale happens inside WhatsApp where dashboards cannot see. Keep a simple record — a notebook or spreadsheet — of chats, serious enquiries and sales per campaign. Tag or label chats in WhatsApp Business so ad enquiries are easy to find and follow up.'},
 {p:'Judge campaigns on cost per genuine enquiry and cost per sale, not cost per chat alone. A campaign producing cheap “price?” messages that never buy is more expensive than one producing fewer, serious conversations.'},
 {h:'Common mistakes to avoid'},
 {ul:['Running ads to a personal WhatsApp number with no business profile, hours or catalogue.','Vague creative with no offer, price indication or service area.','Nobody assigned to reply during ad hours.','Boosting posts randomly instead of running a proper campaign with targeting and tracking.','Judging success by likes and reach while ignoring actual chats and sales.','Sending bulk promotional messages to people who only asked one question — that risks your number being reported and restricted.']},
 {p:'Click-to-WhatsApp ads work best as part of a sensible mix — see <a href="/blog/google-ads-vs-meta-ads-pakistan">Google Ads vs Meta Ads</a> for where they fit. If you want campaigns set up with tracking in your own account, our <a href="/services/ads">Google and Meta Ads service</a> covers it end to end.'}
 ],
 faqs:[
 ['What are click-to-WhatsApp ads?','They are Facebook and Instagram ads whose button opens a WhatsApp chat with your business, with a pre-filled starter message. The customer taps once and is talking to you.'],
 ['Do I need a website for WhatsApp ads?','No. The ad leads straight to WhatsApp, which makes the format practical for businesses without a website — though a good profile and catalogue inside WhatsApp Business are essential.'],
 ['Why do I get many “price?” messages that never buy?','Usually the ad is too vague. State the offer, area and a starting price indication in the creative to attract serious enquiries and filter out casual ones.'],
 ['How fast should I reply to ad enquiries?','As fast as possible during working hours — minutes, not hours. Enquirers often message several businesses and buy from the first helpful reply.'],
 ['Can WhatsApp ads get my number banned?','Running proper Meta ads does not. Problems come from spam behaviour: bulk unsolicited messages, misleading offers or many user reports. Reply helpfully and message only people who contacted you.']]
}
);
POSTS.push(
{
 slug:'youtube-seo-rank-videos-grow-channel',cat:'youtube',catLabel:'YouTube',
 title:'YouTube SEO: How to Rank Videos and Grow a Channel',
 seoTitle:'YouTube SEO — Rank Videos & Grow Your Channel | TechByRash',
 desc:'YouTube SEO for creators in Pakistan: keyword research, titles, thumbnails, retention, Shorts and channel structure. Grow subscribers honestly — read now.',
 kw:'YouTube SEO',
 kws:['how to rank YouTube videos','YouTube channel growth','video SEO optimization','YouTube Shorts growth','YouTube monetization Pakistan'],
 date:'2026-12-02',dateLabel:'2 December 2026',read:'6 min read',
 img:'/assets/img-a43d1c841ed8.webp',
 alt:'YouTube SEO — creator filming a video to camera in a home studio to grow a YouTube channel',
 excerpt:'YouTube is a search engine as much as a video site. This YouTube SEO guide covers keywords, titles, thumbnails, retention and Shorts — the honest system behind channel growth.',
 service:'youtube-growth',related:['on-page-seo-checklist','click-to-whatsapp-ads'],
 intro:[
 'Every day, people type questions into YouTube the way they type them into Google: how to fix, how to learn, how to choose. YouTube SEO is the craft of making your videos the answer those searches find — and then keeping viewers watching once they click.',
 'We practise this on our own channel, @TechByRash, and teach it to creators across Pakistan. No bought subscribers, no view bots — just the system that actually compounds.'],
 body:[
 {h:'How YouTube decides what to show'},
 {p:'YouTube’s goal is to keep viewers watching happily. For search, it matches your title, description and content against the query. For suggested videos and the home feed, it leans heavily on how viewers behave: do they click when shown your thumbnail, and do they keep watching or leave quickly?'},
 {p:'That means ranking is really two jobs. First, be findable and clickable for a real search. Second, deliver on the promise so viewers stay. Videos that do both get shown to more people; videos that click-bait and disappoint get quietly buried.'},
 {h:'Start with topics people actually search'},
 {p:'Before filming, check demand. Type your topic into YouTube search and read the suggestions — those are real searches. Look at the top videos: their titles show the phrasing viewers use, and their view counts show whether the topic has an audience. A brilliant video on a topic nobody searches for is a diary entry.'},
 {p:'For a new channel, specific beats broad. “How to optimize a Google Business Profile for a small shop” can rank and attract exactly the right viewers; “digital marketing tips” competes with the entire internet. Win specific searches first, then widen.'},
 {h:'Titles: clear promise, searchable words'},
 {p:'Your title must do two things: contain the words people search, and make a clear promise worth clicking. Put the main keyword early, keep it readable on a phone screen, and be specific about the outcome. Curiosity is fine; deception is not — a title the video does not deliver destroys retention and trust together.'},
 {h:'Thumbnails: readable in one glance'},
 {p:'Most viewers see your thumbnail small, on a phone, next to ten others. Use a clear subject, strong contrast, and at most a few large words that add information rather than repeating the title. Faces with genuine expression work because humans look at faces. Test honestly: shrink your thumbnail to postage-stamp size — if you cannot tell what it is, redesign it.'},
 {h:'Descriptions, chapters and tags'},
 {p:'Write a description that summarises the video in the first two lines, using your keyword naturally, then adds detail, links and timestamps. Chapters help viewers jump to the part they need and can appear in Google results too. Tags matter far less than they once did; a few accurate ones are enough. Spend the saved time on the title and thumbnail instead.'},
 {h:'Retention: the first 30 seconds decide'},
 {p:'Open by confirming the promise and showing where the video is going — no long intros, no begging for subscriptions before delivering anything. Structure the video so each section earns the next: answer, then deepen. Watch your audience retention graph in YouTube Analytics; the points where viewers leave are your editing notes for the next video.'},
 {p:'End screens and pinned comments should point to the natural next video, turning one view into a session. Playlists organised by topic do the same job quietly for months.'},
 {h:'Shorts: discovery engine, used properly'},
 {p:'Shorts put your channel in front of people who have never heard of you. Cut the strongest moments from long videos, or film short answers to single questions, with a hook in the first second and captions for silent scrolling. Then guide those new viewers to your long videos, where watch time and subscribers deepen.'},
 {p:'Shorts alone rarely build a sustainable channel, and long videos alone grow slowly at the start. Together — Shorts for discovery, long videos for depth — they cover both jobs.'},
 {h:'Consistency and honest growth'},
 {p:'Publish on a schedule you can keep for a year, in a niche you can sustain. Review analytics monthly: which topics earned clicks and watch time, which thumbnails underperformed, where retention drops. Double down on what the data supports rather than chasing every trend.'},
 {p:'Never buy subscribers, views or watch hours. They violate YouTube’s policies, can block monetization or remove the channel, and poison your analytics with viewers who never watch. Organic growth is slower and it is the only kind that lasts. If you want a channel audit and a content plan, see our <a href="/services/youtube-growth">YouTube growth service</a> — and watch the free tutorials on our <a href="/videos">videos page</a>.'}
 ],
 faqs:[
 ['What is YouTube SEO?','YouTube SEO is optimizing your videos — topics, titles, thumbnails, descriptions and structure — so they are found in YouTube and Google search and keep viewers watching.'],
 ['How long does it take to grow a YouTube channel?','It varies with niche, consistency and quality. Specific, searchable topics published steadily usually show traction within months; there are no honest shortcuts or guaranteed timelines.'],
 ['Do tags still matter on YouTube?','Only slightly. Titles, thumbnails and viewer retention matter far more. Add a few accurate tags and spend your effort on the video itself.'],
 ['Can Shorts grow my channel?','Yes — Shorts are excellent for discovery. Pair them with long videos so new viewers have somewhere deeper to go, where watch time and loyalty build.'],
 ['Can you guarantee monetization?','No, and beware anyone who promises it. Bought watch hours and subscribers violate YouTube policy. We help creators grow organically toward the Partner Program requirements.']]
},
{
 slug:'website-cost-in-pakistan',cat:'website',catLabel:'Website',
 title:'How Much Does a Website Cost in Pakistan? An Honest Guide',
 seoTitle:'How Much Does a Website Cost in Pakistan? | TechByRash',
 desc:'How much does a website cost in Pakistan? An honest breakdown of pages, design, features, content, domain, hosting and maintenance. Read before you pay.',
 kw:'how much does a website cost in Pakistan',
 kws:['website design cost Pakistan','WordPress website price Pakistan','business website cost','e-commerce website cost Pakistan'],
 date:'2026-11-30',dateLabel:'30 November 2026',read:'6 min read',
 img:'/assets/img-1d17d526de31.webp',
 alt:'How much does a website cost in Pakistan — business website designs shown on laptop and phone',
 excerpt:'Quotes for “a website” in Pakistan vary wildly because the phrase covers very different things. Here is what actually drives the cost, the hidden bills to ask about, and how to get a fair quote.',
 service:'website-design',related:['website-design-that-converts','wordpress-website-speed'],
 intro:[
 'Ask three developers how much a website costs in Pakistan and you may get three very different answers — all of them honest. That is because “a website” can mean a five-page brochure for a clinic or an online store with payments, courier integration and hundreds of products. The price follows the work.',
 'This guide will not invent a price list. Instead it explains exactly what you are paying for, what pushes a quote up or down, and the questions that protect you — so when you request a quote, you can judge it fairly.'],
 body:[
 {h:'What you are actually paying for'},
 {p:'A website price is a bundle of separate things. Understanding the parts is how you compare quotes sensibly:'},
 {ul:['<strong>Domain:</strong> your address on the internet, renewed yearly. You should own it in your own name and account.','<strong>Hosting:</strong> the server your website lives on, also yearly. Quality here affects speed and reliability every day.','<strong>Design and development:</strong> the skilled time to plan, design, build and test your pages. Usually the largest part of the quote.','<strong>Content:</strong> writing, photos and product data. Supplied by you, it costs time; produced for you, it is a separate job.','<strong>Themes, plugins and licences:</strong> premium tools some builds use, often renewed yearly.','<strong>Maintenance:</strong> updates, backups, security and small changes after launch.']},
 {p:'When one quote is far cheaper than others, it is usually because some of these parts are missing, minimal, or billed later. Ask what is included before comparing totals.'},
 {h:'What pushes the price up or down'},
 {h3:'Number of pages and features'},
 {p:'A homepage, services, about and contact page is a contained job. Add online booking, memberships, multi-language Urdu and English, or a store with payments and shipping rules, and the work multiplies. Every feature is design, building and testing time.'},
 {h3:'Template versus custom design'},
 {p:'Customising a good ready-made theme is faster and cheaper. Designing original layouts around your brand takes longer and costs more, but looks like your business rather than everyone else’s. Neither is automatically right — it depends on your budget and how much standing out matters in your market.'},
 {h3:'E-commerce complexity'},
 {p:'A store’s cost grows with product count, variations, payment methods — cards, bank transfer, cash on delivery — courier integration, discount rules and returns handling. Entering and formatting products is real work; clarify who does it and for how many products.'},
 {h3:'Content readiness'},
 {p:'If you supply finished text and good photos, the build moves quickly. If the developer must write every page, source images and chase information, that time is in the quote. Preparing your content early is one of the easiest ways to keep cost down.'},
 {h3:'Who builds it, and what “done” includes'},
 {p:'A freelancer, a small studio and a large agency have different overheads, so the same brief prices differently. Just as important is what “done” means: some quotes end when the site goes live; others include SEO setup, Google Business Profile help, training to update the site yourself, and a period of fixes. Compare scope, not just the number.'},
 {h:'Hidden costs and traps to ask about'},
 {ul:['Renewals: domain, hosting and premium licences come back every year — ask the yearly total.','Ownership: the domain, hosting and website files should be in your accounts, with full admin access handed over.','Pirated themes or plugins: “free” nulled tools are a common source of malware and hidden spam. Refuse them.','Maintenance: ask what updates, backups and security cost after launch, and what happens if you skip them.','Payment terms: staged payments tied to progress are normal; full payment upfront with no contract is a risk.','Training: will you be shown how to edit text, photos and products yourself?']},
 {h:'How to get a fair quote'},
 {p:'Describe your business, the pages you think you need, features like online payments or booking, and examples of websites you like. Share your logo, text and photos if you have them. A good developer will ask questions, suggest the right scope — sometimes smaller than you imagined — and explain the quote in parts.'},
 {p:'Be cautious with anyone who quotes instantly without asking about your business, guarantees Google rankings as part of the price, or will not put scope and ownership in writing. The cheapest website is rarely the one that brings enquiries; a clear, fast, trustworthy site that customers can contact in one tap is the investment that pays back. Our guide to <a href="/blog/website-design-that-converts">website design that converts</a> shows what that looks like.'},
 {p:'If you would like an honest quote for your business, message us on WhatsApp with your business type and what you need. We will reply with the scope we recommend and a clear price — no obligation, and no invented numbers before we understand the job. See what is included in our <a href="/services/website-design">website design service</a>.'}
 ],
 faqs:[
 ['Why do website quotes in Pakistan vary so much?','Because scope varies: pages, features, custom versus template design, e-commerce complexity, content readiness and what support is included. Compare itemised scope, not just totals.'],
 ['What yearly costs does a website have?','Domain renewal, hosting, any premium theme or plugin licences, and maintenance for updates, backups and security. Ask for the full yearly figure before you commit.'],
 ['Is WordPress free?','The WordPress software itself is free. Design, development time, hosting, domain and any premium tools are the real costs of a working business website.'],
 ['Should I own my domain and hosting?','Yes. Register the domain and hosting in your own name and accounts, and make sure you receive full admin access. That way your website remains yours whoever maintains it.'],
 ['How do I get a quote from TechByRash?','Message us on WhatsApp at +92 327 6434422 with your business type and what you need. We will recommend an honest scope and share a clear quote, Mon–Sat 9 AM–9 PM.']]
}
);

/* ---- blog rendering ---- */
function blogCard(p){
 return '<article class="blog-card" data-cat="'+p.cat+'">'
 +'<a class="blog-thumb" href="/blog/'+p.slug+'" aria-label="Read: '+esc(p.title)+'"><img src="'+p.img+'" alt="'+esc(p.alt)+'" loading="lazy" width="1280" height="800" decoding="async"></a>'
 +'<div class="blog-card-body"><span class="blog-cat">'+esc(p.catLabel)+'</span>'
 +'<h3><a href="/blog/'+p.slug+'">'+esc(p.title)+'</a></h3>'
 +'<p>'+esc(p.excerpt)+'</p>'
 +'<div class="blog-meta"><span>'+esc(p.dateLabel)+'</span><span aria-hidden="true">·</span><span>'+esc(p.read)+'</span></div>'
 +'<a class="more" href="/blog/'+p.slug+'">Read article '+ARROW+'</a></div></article>';
}
function renderBlogIndex(){
 var faqs=[
  ['What does the TechByRash blog cover?','Practical guides on SEO, local SEO and Google Business Profile, website design and speed, Google and Meta Ads, and YouTube growth — written for small businesses and creators in Pakistan.'],
  ['Who writes the TechByRash blog?','Articles are written by Rashid Azam, founder of TechByRash, a web developer and SEO specialist based in Dera Ghazi Khan, Punjab, Pakistan.'],
  ['Can TechByRash help with the topics in these articles?','Yes. Every guide links to the related service, and you can start with a free audit on WhatsApp at +92 327 6434422, Mon–Sat 9 AM–9 PM.']];
 var html='<section class="sp-hero"><div class="wrap">'
 +'<nav class="sp-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span aria-current="page">Blog</span></nav>'
 +'<div class="sp-grid"><div>'
 +'<span class="eyebrow">'+esc(BLOG_INDEX.kw)+'</span>'
 +'<h1>SEO, website &amp; marketing guides, <em>in plain words.</em></h1>'
 +'<p class="sub">Practical articles for small businesses in Pakistan — Google Maps, SEO, website design, ads and YouTube growth. No fluff, no invented numbers, just what works.</p>'
 +ctas('Digital Marketing','Not sure — advise me')
 +trustStrip()
 +kwChips(BLOG_INDEX.kws)
 +'</div>'
 +'<figure class="sp-fig"><img src="'+BLOG_INDEX.img+'" alt="'+esc(BLOG_INDEX.alt)+'" fetchpriority="high" width="1280" height="800" decoding="async"><figcaption><b>Written by Rashid Azam.</b> Founder of TechByRash, web developer &amp; SEO specialist in Dera Ghazi Khan.</figcaption></figure>'
 +'</div></div></section>'
 +'<section class="light"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">The TechByRash blog</span><h2>Latest <em>articles</em></h2><p>Filter by topic, then open any article for the full guide with checklists and FAQs.</p></div>'
 +'<div class="filters blog-filters" role="group" aria-label="Filter articles by category">'
 +BLOG_CATS.map(function(c,i){return '<button class="chip chip-light'+(i===0?' active':'')+'" type="button" data-bfilter="'+c[0]+'">'+c[1]+'</button>';}).join('')
 +'</div>'
 +'<div class="blog-grid" id="blogGrid">'+POSTS.map(blogCard).join('')+'</div>'
 +'<p class="blog-empty" id="blogEmpty" hidden>No articles in this category yet — try another filter.</p>'
 +'</div></section>'
 +faqSection('Blog — <em>common questions</em>',faqs)
 +ctaBand('Digital Marketing','Not sure — advise me','Want this done for your business?');
 return {html:html,faqs:faqs};
}
function slugify(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');}
function postBySlug(slug){for(var i=0;i<POSTS.length;i++)if(POSTS[i].slug===slug)return POSTS[i];return null;}
var OFFICIAL={
 'rank-on-google-maps-local-seo-pakistan':[['Google Business Profile Help Centre','https://support.google.com/business'],['Google Search Central — SEO Starter Guide','https://developers.google.com/search/docs/fundamentals/seo-starter-guide']],
 'google-business-profile-optimization-checklist':[['Google Business Profile Help Centre','https://support.google.com/business']],
 'on-page-seo-checklist':[['Google Search Central — SEO Starter Guide','https://developers.google.com/search/docs/fundamentals/seo-starter-guide']],
 'technical-seo-basics':[['Google Search Central documentation','https://developers.google.com/search/docs/fundamentals/seo-starter-guide']],
 'get-more-google-reviews':[['Google Business Profile Help Centre','https://support.google.com/business']],
 'wordpress-website-speed':[['WordPress.org documentation','https://wordpress.org/documentation/']],
 'website-design-that-converts':[['Google Search Central — SEO Starter Guide','https://developers.google.com/search/docs/fundamentals/seo-starter-guide']],
 'google-ads-vs-meta-ads-pakistan':[['Google Ads Help Centre','https://support.google.com/google-ads'],['Meta Business Help Centre','https://www.facebook.com/business/help']],
 'click-to-whatsapp-ads':[['Meta Business Help Centre','https://www.facebook.com/business/help']],
 'youtube-seo-rank-videos-grow-channel':[['YouTube Help Centre','https://support.google.com/youtube']],
 'website-cost-in-pakistan':[['WordPress.org documentation','https://wordpress.org/documentation/']]
};
function officialResources(slug){
 var list=OFFICIAL[slug];if(!list||!list.length)return '';
 return '<div class="post-resources"><h2>Official resources</h2><ul>'
  +list.map(function(r){return '<li>'+CHECK+'<span><a href="'+r[1]+'" target="_blank" rel="noopener">'+esc(r[0])+'</a> — straight from the source, always up to date.</span></li>';}).join('')
  +'</ul></div>';
}
function renderPost(p){
 var toc=p.body.filter(function(b){return b.h;});
 var bodyHtml=p.body.map(function(b){
  if(b.h)return '<h2 id="toc-'+slugify(b.h)+'">'+esc(b.h)+'</h2>';
  if(b.h3)return '<h3>'+esc(b.h3)+'</h3>';
  if(b.p)return '<p>'+b.p+'</p>';
  if(b.ul)return '<ul class="post-list">'+b.ul.map(function(li){return '<li>'+CHECK+'<span>'+li+'</span></li>';}).join('')+'</ul>';
  return '';
 }).join('');
 var related=p.related.map(postBySlug).filter(Boolean);
 var svc=SERVICES[p.service];
 var html='<section class="sp-hero post-hero"><div class="wrap">'
 +'<nav class="sp-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><a href="/blog">Blog</a><span aria-hidden="true">›</span><span aria-current="page">'+esc(p.catLabel)+'</span></nav>'
 +'<div class="post-head"><span class="eyebrow">'+esc(p.kw)+'</span>'
 +'<h1>'+esc(p.title)+'</h1>'
 +'<p class="sub">'+esc(p.excerpt)+'</p>'
 +'<div class="post-byline"><img src="/assets/img-7607577baf5f.webp" alt="Rashid Azam, founder of TechByRash — web developer and SEO specialist in Dera Ghazi Khan, Pakistan" width="640" height="640" decoding="async">'
 +'<span><b>Rashid Azam</b><small>Founder, TechByRash · Web Developer &amp; SEO Specialist</small></span>'
 +'<span class="post-byline-meta">'+esc(p.dateLabel)+' · '+esc(p.read)+'</span></div>'
 +'</div>'
 +'<figure class="sp-fig post-fig"><img src="'+p.img+'" alt="'+esc(p.alt)+'" fetchpriority="high" width="1280" height="800" decoding="async"><figcaption><b>'+esc(p.catLabel)+' guide.</b> Written for small businesses in Pakistan by TechByRash, Dera Ghazi Khan.</figcaption></figure>'
 +'</div></section>'
 +'<section class="light post-section"><div class="wrap"><div class="post-layout">'
 +'<aside class="post-toc" aria-label="Table of contents"><h2>In this article</h2><ol>'
 +toc.map(function(b){return '<li><a href="#toc-'+slugify(b.h)+'" data-toc="toc-'+slugify(b.h)+'">'+esc(b.h)+'</a></li>';}).join('')
 +'</ol><a class="btn btn-gold post-toc-cta" href="/contact" data-audit-service="'+esc(svc.form)+'">Get a Free Audit</a></aside>'
 +'<article class="post-body">'
 +p.intro.map(function(t){return '<p class="post-lead">'+t+'</p>';}).join('')
 +bodyHtml
 +officialResources(p.slug)
 +'<div class="post-service"><span class="eyebrow">Related service</span><h2>'+esc(svc.name)+' at TechByRash</h2><p>'+esc(svc.intro)+'</p>'
 +'<div class="hero-ctas"><a class="btn btn-navy" href="/services/'+p.service+'">View '+esc(svc.name)+' service '+ARROW+'</a>'
 +'<a class="btn btn-gold" href="'+WA+encodeURIComponent('Hi TechByRash, I read your blog article "'+p.title+'" and I want a free audit.')+'" target="_blank" rel="noopener">'+WAICON+' Free Audit on WhatsApp</a></div></div>'
 +'<div class="author-box"><img src="/assets/img-7607577baf5f.webp" alt="Rashid Azam, founder of TechByRash — web developer and SEO specialist in Dera Ghazi Khan, Pakistan" width="640" height="640" loading="lazy" decoding="async">'
 +'<div><span class="eyebrow">Written by</span><h2>Rashid Azam</h2><p>Founder of TechByRash — web developer and SEO specialist based at University of Education Lahore, Dera Ghazi Khan Campus. Rashid helps small businesses across Pakistan get found on Google and turn searches into calls and WhatsApp enquiries.</p>'
 +'<a class="more" href="/about">About TechByRash '+ARROW+'</a></div></div>'
 +'</article></div></div></section>'
 +faqSection(esc(p.catLabel)+' — <em>common questions</em>',p.faqs)
 +'<section class="light" style="padding-top:0"><div class="wrap">'
 +'<div class="sec-head"><span class="eyebrow">Keep reading</span><h2>Related <em>articles</em></h2></div>'
 +'<div class="blog-grid blog-grid-2">'+related.map(blogCard).join('')+'</div>'
 +'<div class="all-services-row"><a class="btn btn-navy" href="/blog">View all articles '+ARROW+'</a></div>'
 +'</div></section>'
 +ctaBand(svc.name,svc.form,'Want a free audit for your business?');
 return {html:html,faqs:p.faqs};
}
function blogIndexSchema(faqs){
 return {'@context':'https://schema.org','@graph':[
  {'@type':'Blog','name':'TechByRash Blog','description':BLOG_INDEX.desc,'url':'/blog','image':BLOG_INDEX.img,'inLanguage':'en-PK',
   'publisher':{'@type':'ProfessionalService','name':'TechByRash'},
   'blogPost':POSTS.map(function(p){return {'@type':'BlogPosting','headline':p.title,'url':'/blog/'+p.slug,'datePublished':p.date,'image':p.img,
    'author':{'@type':'Person','name':'Rashid Azam','url':'https://rashidazam.me'}};})},
  {'@type':'BreadcrumbList','itemListElement':[
   {'@type':'ListItem','position':1,'name':'Home','item':'#top'},
   {'@type':'ListItem','position':2,'name':'Blog','item':'/blog'}]},
  {'@type':'FAQPage','mainEntity':faqs.map(function(f){return {'@type':'Question','name':f[0],'acceptedAnswer':{'@type':'Answer','text':f[1]}};})}
 ]};
}
function postSchema(p){
 var url='/blog/'+p.slug;
 return {'@context':'https://schema.org','@graph':[
  {'@type':'BlogPosting','headline':p.title,'description':p.desc,'url':url,'image':p.img,'inLanguage':'en-PK',
   'datePublished':p.date,'dateModified':p.date,'articleSection':p.catLabel,'keywords':p.kw+', '+p.kws.join(', '),
   'author':{'@type':'Person','name':'Rashid Azam','jobTitle':'Web Developer & SEO Specialist','image':'/assets/img-7607577baf5f.webp','url':'https://rashidazam.me',
    'worksFor':{'@type':'ProfessionalService','name':'TechByRash'}},
   'publisher':{'@type':'ProfessionalService','name':'TechByRash','logo':{'@type':'ImageObject','url':'/assets/img-14817fdb7688.png'}},
   'mainEntityOfPage':{'@type':'WebPage','@id':url}},
  {'@type':'BreadcrumbList','itemListElement':[
   {'@type':'ListItem','position':1,'name':'Home','item':'#top'},
   {'@type':'ListItem','position':2,'name':'Blog','item':'/blog'},
   {'@type':'ListItem','position':3,'name':p.title,'item':url}]},
  {'@type':'FAQPage','mainEntity':p.faqs.map(function(f){return {'@type':'Question','name':f[0],'acceptedAnswer':{'@type':'Answer','text':f[1]}};})}
 ]};
}
function bindBlog(){
 var chips=container.querySelectorAll('[data-bfilter]');
 var cards=container.querySelectorAll('#blogGrid .blog-card');
 var empty=document.getElementById('blogEmpty');
 chips.forEach(function(chip){
  chip.addEventListener('click',function(){
   chips.forEach(function(c){c.classList.remove('active');});
   chip.classList.add('active');
   var f=chip.getAttribute('data-bfilter');var shown=0;
   cards.forEach(function(card){
    var show=(f==='all'||card.getAttribute('data-cat')===f);
    card.classList.toggle('hide',!show);if(show)shown++;
   });
   if(empty)empty.hidden=shown>0;
  });
 });
}

/* ---- meta + schema ---- */
var HOME={title:document.title,desc:(document.querySelector('meta[name="description"]')||{}).content||'',
 kw:'website design services in Pakistan, SEO services in Pakistan, local SEO, Google Business Profile optimization, Google Ads, Meta Ads, YouTube growth, digital marketing Dera Ghazi Khan',
 img:'/assets/img-367ba09fc53e.webp',url:'#top'};
function setMeta(name,content,isProp){
 var sel=isProp?'meta[property="'+name+'"]':'meta[name="'+name+'"]';
 var el=document.querySelector(sel);
 if(!el){el=document.createElement('meta');el.setAttribute(isProp?'property':'name',name);document.head.appendChild(el);}
 el.setAttribute('content',content);
}
function setCanonical(href){
 var el=document.querySelector('link[rel="canonical"]');
 if(!el){el=document.createElement('link');el.setAttribute('rel','canonical');document.head.appendChild(el);}
 el.setAttribute('href',href);
}
function setSchema(obj){
 var el=document.getElementById('spSchema');
 if(!obj){if(el)el.remove();return;}
 if(!el){el=document.createElement('script');el.type='application/ld+json';el.id='spSchema';document.head.appendChild(el);}
 el.textContent=JSON.stringify(obj)
  .replace(/"#top"/g,'"https://techbyrash.site/"')
  .replace(/"(\/(?:services|blog|work|videos|reviews|about|contact)(?:\/[^"]*)?)"/g,'"https://techbyrash.site$1"')
  .replace(/"\/assets\//g,'"https://techbyrash.site/assets/')
  .replace(/"assets\//g,'"https://techbyrash.site/assets/');
}
var SITE_BASE='https://techbyrash.site';
function absUrl(u){
 if(!u)return SITE_BASE+'/';
 if(u==='#top'||u==='/')return SITE_BASE+'/';
 if(u.charAt(0)==='/')return SITE_BASE+u;
 if(u.indexOf('/assets/')===0)return SITE_BASE+u;
 return u;
}
function setAlternate(lang,href){
 var el=document.querySelector('link[rel="alternate"][hreflang="'+lang+'"]');
 if(!el){el=document.createElement('link');el.setAttribute('rel','alternate');el.setAttribute('hreflang',lang);document.head.appendChild(el);}
 el.setAttribute('href',href);
}
function applySeo(o){
 var extra=o;
 o={title:o.title,desc:o.desc,kw:o.kw,img:absUrl(o.img),url:absUrl(o.url),type:o.type};
 document.title=o.title;
 setMeta('description',o.desc);
 setMeta('keywords',o.kw||'');
 setMeta('robots','index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
 setMeta('theme-color','#050D1F');
 setMeta('og:title',o.title,true);setMeta('og:description',o.desc,true);
 setMeta('og:type',o.type||'website',true);setMeta('og:url',o.url,true);setMeta('og:image',o.img,true);
 setMeta('og:site_name','TechByRash',true);setMeta('og:locale','en_PK',true);
 setMeta('og:image:alt',o.title,true);
 setMeta('twitter:card','summary_large_image');setMeta('twitter:title',o.title);
 setMeta('twitter:description',o.desc);setMeta('twitter:image',o.img);setMeta('twitter:image:alt',o.title);
 if(o.type==='article'&&extra.date){
  setMeta('article:published_time',extra.date,true);setMeta('article:modified_time',extra.date,true);
  setMeta('article:author','Rashid Azam',true);
  if(extra.section)setMeta('article:section',extra.section,true);
 }
 setCanonical(o.url);
 setAlternate('en-PK',o.url);setAlternate('x-default',o.url);
}
function setActiveNav(h){
 var p=h.replace(/^#/,'');
 document.querySelectorAll('header a[href^="/"]').forEach(function(a){
  var href=a.getAttribute('href');
  var on=(href===p)||(p.indexOf('/services')===0&&href==='/services')||(p.indexOf('/blog')===0&&href==='/blog');
  a.classList.toggle('active',on);
  if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
}
var PROVIDER={'@type':'ProfessionalService','@id':'https://techbyrash.site/#business','name':'TechByRash','url':'https://techbyrash.site/','logo':'/assets/img-14817fdb7688.png','image':'/assets/img-367ba09fc53e.webp','telephone':'+923276434422','areaServed':{'@type':'Country','name':'Pakistan'},'contactPoint':{'@type':'ContactPoint','telephone':'+923276434422','contactType':'customer service','availableLanguage':['en','ur']},'openingHoursSpecification':{'@type':'OpeningHoursSpecification','dayOfWeek':['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],'opens':'09:00','closes':'21:00'},
 'address':{'@type':'PostalAddress','streetAddress':'University of Education Lahore, Dera Ghazi Khan Campus','addressLocality':'Dera Ghazi Khan','addressRegion':'Punjab','addressCountry':'PK'},
 'openingHours':'Mo-Sa 09:00-21:00','founder':{'@type':'Person','name':'Rashid Azam','jobTitle':'Web Developer & SEO Specialist','image':'/assets/img-7607577baf5f.webp','url':'https://rashidazam.me'},'sameAs':['https://www.youtube.com/@TechByRash','https://www.tiktok.com/@techbyrash',GMB,'https://rashidazam.me'],
 'aggregateRating':{'@type':'AggregateRating','ratingValue':'5.0','reviewCount':'14'}};
function pageSchema(slug,s,faqs){
 var url='/services'+(slug?'/'+slug:'');
 var crumbs=[{'@type':'ListItem','position':1,'name':'Home','item':'#top'},{'@type':'ListItem','position':2,'name':'Services','item':'/services'}];
 if(slug)crumbs.push({'@type':'ListItem','position':3,'name':s.name,'item':url});
 return {'@context':'https://schema.org','@graph':[
  {'@type':'Service','name':s.name+' — TechByRash','serviceType':s.kw,'description':s.desc,'url':url,'image':s.img,
   'provider':PROVIDER,'areaServed':{'@type':'Country','name':'Pakistan'},
   'audience':{'@type':'BusinessAudience','audienceType':'Small businesses'}},
  {'@type':'BreadcrumbList','itemListElement':crumbs},
  {'@type':'FAQPage','mainEntity':faqs.map(function(f){return {'@type':'Question','name':f[0],'acceptedAnswer':{'@type':'Answer','text':f[1]}};})}
 ]};
}

/* ---- router ---- */
var container=document.getElementById('servicePage');
var pendingService=null;
function scrollTop(){
 try{window.scrollTo({top:0,left:0,behavior:'instant'});}
 catch(err){window.scrollTo(0,0);}
}
/* Open service pages directly on tap instead of relying on hashchange,
   which some in-app browsers swallow — the tap must always open the page. */
document.addEventListener('click',function(e){
 var a=e.target.closest?e.target.closest('a[href^="#"]'):null;
 if(!a)return;
 if(a.hasAttribute('data-toc')){
  e.preventDefault();
  var t=document.getElementById(a.getAttribute('data-toc'));
  if(t)t.scrollIntoView({behavior:'smooth',block:'start'});
  return;
 }
 if(a.hasAttribute('data-audit-service'))pendingService=a.getAttribute('data-audit-service');
 var href=a.getAttribute('href');
 if(href.indexOf('#/')!==0)return; /* real-path links navigate to the prerendered page */
 e.preventDefault();
 var menu=document.getElementById('mobileMenu');
 var burger=document.getElementById('burger');
 if(menu)menu.classList.remove('open');
 if(burger){burger.classList.remove('open');burger.setAttribute('aria-expanded','false');}
 try{window.history.pushState(null,'',href);}catch(err){}
 route(href);
});
function route(forceHash){
 var h;
 if(typeof forceHash==='string')h=forceHash;
 else if(window.location.hash.indexOf('#/')===0)h=window.location.hash;
 else h='#'+window.location.pathname.replace(/\/$/,'');
 var bm=h.match(/^#\/blog(?:\/([a-z0-9-]+))?\/?$/);
 if(bm&&(!bm[1]||postBySlug(bm[1]))){
  if(bm[1]){
   var post=postBySlug(bm[1]),pout=renderPost(post);
   container.innerHTML=pout.html;
   applySeo({title:post.seoTitle,desc:post.desc,kw:post.kw+', '+post.kws.join(', '),img:post.img,url:'/blog/'+post.slug,type:'article',date:post.date,section:post.catLabel});
   setSchema(postSchema(post));
  }else{
   var bout=renderBlogIndex();
   container.innerHTML=bout.html;
   applySeo({title:BLOG_INDEX.title,desc:BLOG_INDEX.desc,kw:BLOG_INDEX.kw+', '+BLOG_INDEX.kws.join(', '),img:BLOG_INDEX.img,url:'/blog'});
   setSchema(blogIndexSchema(bout.faqs));
   bindBlog();
  }
  document.body.classList.add('sp-on');
  setActiveNav(h);
  if(window.__updateOpenBadges)window.__updateOpenBadges();
  scrollTop();
  return;
 }
 var pm=h.match(/^#\/(work|videos|reviews|about|contact)\/?$/);
 if(pm){
  var key=pm[1],pg=PAGES[key],out=pg.render();
  container.innerHTML=out.html;
  applySeo({title:pg.title,desc:pg.desc,kw:pg.kw+', '+pg.kws.join(', '),img:pg.img,url:'/'+key});
  setSchema(mainPageSchema(key,pg,out.faqs));
  document.body.classList.add('sp-on');
  setActiveNav('/'+key);
  bindPage(key);
  if(window.__updateOpenBadges)window.__updateOpenBadges();
  scrollTop();
  return;
 }
 var m=h.match(/^#\/services(?:\/([a-z-]+))?\/?$/);
 if(m&&(m[1]===undefined||SERVICES[m[1]])){
  var slug=m[1];
  if(slug){
   var s=SERVICES[slug];
   container.innerHTML=renderService(slug);
   applySeo({title:s.title,desc:s.desc,kw:s.kw+', '+s.kws.join(', '),img:s.img,url:'/services/'+slug});
   setSchema(pageSchema(slug,s,s.faqs));
  }else{
   container.innerHTML=renderIndex();
   applySeo({title:INDEX.title,desc:INDEX.desc,kw:INDEX.kw+', '+INDEX.kws.join(', '),img:INDEX.img,url:'/services'});
   setSchema(pageSchema(null,{name:'Digital Marketing Services',kw:INDEX.kw,desc:INDEX.desc,img:INDEX.img},
    [['Which digital marketing service should my business start with?','It depends on where your customers are. Local businesses usually start with Google Business Profile and a good website; businesses that need enquiries fast add Google or Meta Ads. The free audit tells you the honest order.'],
     ['Do you work with businesses outside Dera Ghazi Khan?','Yes. We are based at University of Education Lahore, Dera Ghazi Khan Campus, and work with clients across Pakistan over WhatsApp and calls, Mon–Sat 9 AM–9 PM.'],
     ['How do I get started with TechByRash?','Tap Get this service on any service, or send the free audit form. We reply on WhatsApp, review your business, and share a clear plan before any commitment.'],
     ['Do you guarantee rankings, sales or monetization?','No — nobody honest can. Google, Meta and YouTube control their platforms. We guarantee careful work, honest advice and reporting you can understand.']]));
  }
  document.body.classList.add('sp-on');
  setActiveNav(h);
  if(window.__updateOpenBadges)window.__updateOpenBadges();
  scrollTop();
  return;
 }
 var wasOn=document.body.classList.contains('sp-on');
 document.body.classList.remove('sp-on');
 container.innerHTML='';
 applySeo(HOME);
 setSchema(null);
 setActiveNav('');
 if(pendingService){
  var sel=document.getElementById('inService');
  if(sel)sel.value=pendingService;
  pendingService=null;
 }
 if(wasOn&&h&&h.length>1){
  var target=null;
  try{target=document.querySelector(h);}catch(err){}
  if(target)setTimeout(function(){target.scrollIntoView({behavior:'smooth'});},60);
  else scrollTop();
 }
}
window.addEventListener('hashchange',route);
route();
})();
