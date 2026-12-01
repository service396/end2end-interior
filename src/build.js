// Static site generator for End2End Interior. Run: node src/build.js  → outputs to dist/
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist');
const SITE = 'https://end2endinterior.com';
const FORM_ENDPOINT = process.env.FORM_ENDPOINT || '/';

/* ---------- helpers ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dot = '&nbsp;&nbsp;·&nbsp;&nbsp;';
const IMG_EXT = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'static/assets/img/manifest.json'), 'utf8')); } catch (e) { return {}; } })();
const imgSrc = (h) => `/assets/img/${h}.${IMG_EXT[h] || 'jpg'}`;
const img = (h, alt, w, h2, eager) => `<img src="${imgSrc(h)}" alt="${esc(alt)}" width="${w}" height="${h2}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

const I = {
  arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 8h11.5M9 3.5 13.5 8 9 12.5"/></svg>',
  prev: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M15 9H3.5M8 4 3 9l5 5"/></svg>',
  next: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 9h11.5M10 4l5 5-5 5"/></svg>',
  play: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 3.2v13.6a.6.6 0 0 0 .9.5l11-6.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z"/></svg>',
  close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg>',
  cal: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="8" width="30" height="27" rx="2"/><path d="M5 15h30M13 5v6M27 5v6"/></svg>',
  rupee: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="20" cy="20" r="15"/><path d="M14 13h12M14 18h12M17 13c6 0 6 9 0 9h-3l9 7"/></svg>',
  shield: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 5 8 9.5v9c0 8 5.2 13.5 12 16.5 6.8-3 12-8.5 12-16.5v-9L20 5Z"/></svg>',
  check: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/><path d="m6.5 10.2 2.3 2.3 4.7-5"/></svg>',
  bigcheck: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 14.5 5.5 5.5L22.5 9"/></svg>',
  user: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="14" cy="10" r="5"/><path d="M4.5 24c1.5-5 5-7.5 9.5-7.5s8 2.5 9.5 7.5"/></svg>',
};

const NAV = [
  ['Home', '/'], ['About Us', '/about/'], ['Services', '/services/'], ['Our Process', '/process/'],
  ['Projects', '/projects/'], ['Testimonials', '/testimonials/'], ['Blog', '/blog/'],
];

const linkArrow = (label, href, cls = '') => `<a class="link-arrow ${cls}" href="${href}">${esc(label)}${I.arrow}</a>`;
const eyebrow = (t, cls = '') => `<p class="eyebrow ${cls}">${t}</p>`;

const header = (active) => `
<a class="skip" href="#main">Skip to content</a>
<header class="header">
  <div class="wrap header__in">
    <a class="logo" href="/" aria-label="End2End Interior, home"><img src="/assets/img/logo.png" alt="End2End Interior" width="143" height="44"></a>
    <nav class="nav" id="site-nav" aria-label="Main">
      ${NAV.map(([l, h]) => `<a href="${h}"${active === h ? ' aria-current="page"' : ''}>${l}</a>`).join('\n      ')}
      <a class="btn btn--sm" href="/contact/">Request a Callback</a>
    </nav>
    <a class="btn btn--sm" href="/contact/">Request a Callback</a>
    <button class="burger" type="button" aria-label="Open menu" aria-controls="site-nav" aria-expanded="false"><span></span></button>
  </div>
</header>
<div class="nav-scrim" aria-hidden="true"></div>
<div class="header-spacer" aria-hidden="true"></div>`;

const footer = `
<footer class="footer">
  <div class="wrap">
    <div class="footer__cols">
      <div class="footer__brand">
        <a class="logo" href="/" aria-label="End2End Interior, home"><img src="/assets/img/logo.png" alt="End2End Interior" width="182" height="56" loading="lazy"></a>
        <p class="small">Interior design and execution, engineered end to end. Kolkata, since 2022. Built on infrastructure experience since 2008.</p>
      </div>
      <div class="footer__col">${eyebrow('Explore', 'eyebrow--muted')}
        ${NAV.map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}
      </div>
      <div class="footer__col">${eyebrow('Services', 'eyebrow--muted')}
        <a href="/services/#plan-design">Space Planning</a><a href="/services/#plan-design">3D Visualization</a><a href="/services/#furnish-style">Furniture &amp; Carpentry</a><a href="/services/#build-services">Lighting &amp; Electrical</a><a href="/services/#build-services">Civil Work</a><a href="/services/#build-services">Home Automation &amp; AV</a>
      </div>
      <div class="footer__col">${eyebrow('Studio', 'eyebrow--muted')}
        <a href="https://www.google.com/maps/search/?api=1&query=22.6729965,88.3219452" target="_blank" rel="noopener">Kolkata, West Bengal</a>
        <a href="tel:+910000000000">+91 XXXXX XXXXX</a>
        <a class="break-anywhere" href="mailto:hello@end2endinterior.com">hello@end2endinterior.com</a>
        <span>Mon to Sun, 10am to 7pm</span>
      </div>
    </div>
    <div class="footer__bottom">
      <p>© 2026 End2End Interior. All rights reserved.</p>
      <div class="footer__social"><a href="#" rel="noopener">Instagram</a><a href="#" rel="noopener">Facebook</a><a href="#" rel="noopener">LinkedIn</a><a href="#" rel="noopener">Houzz</a></div>
    </div>
  </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite">${I.check}<div><b></b><span></span></div></div>`;

const ctaBand = `
<section class="cta-band">
  <div class="wrap">
    <div class="stack g-20" data-reveal>
      ${eyebrow('Start a project', 'eyebrow--sand')}
      <h2 class="h1">One team. One timeline.<br>From first sketch to final handover.</h2>
      <p class="lead">Tell us about your space. We will come back with a clear plan, an honest estimate and a schedule you can hold us to.</p>
    </div>
    <a class="btn btn--light" href="/contact/" data-reveal>Book a Free Consultation</a>
  </div>
</section>`;

const pageHero = (crumb, title, text) => `
<section class="page-hero">
  <div class="wrap">
    <p class="crumbs" data-reveal><a href="/">Home</a>${dot}${crumb}</p>
    <div class="page-hero__row">
      <h1 class="display" data-reveal style="--i:1">${title}</h1>
      <p class="lead" data-reveal style="--i:2">${text}</p>
    </div>
  </div>
</section>`;

const layout = ({ title, desc, active, body, extraHead = '' }) => `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#f8f5f0">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<link rel="icon" href="/assets/img/favicon.png">
<link rel="preload" href="/assets/fonts/jost-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/style.css">
${extraHead}
</head>
<body>
${header(active)}
<main id="main">
${body}
</main>
${footer}
<script src="/assets/js/main.js" defer></script>
</body>
</html>
`;

/* ---------- shared data ---------- */
const PROJECTS = [
  { slug: 'ballygunge', name: 'Ballygunge Residence', cat: 'Residential', kind: '4 BHK', meta: `4 BHK${dot}1,800 sq ft${dot}120 days`, img: 'bde33ba0', gridImg: '7338bd1b', location: 'Ballygunge, Kolkata', size: `4 BHK${dot}1,800 sq ft`, start: '23 May 2025', dur: '120 days', scope: 'Civil demolition, flooring, false ceiling, woodwork, electrical', gallery: ['7338bd1b', 'af491a4a', 'fd343af1'], brief: true },
  { slug: 'dumdum', name: 'Dumdum Residence', cat: 'Residential', kind: '3 BHK', meta: `3 BHK${dot}1,200 sq ft${dot}90 days`, img: '2a02a9e7', location: 'Dumdum, Kolkata', size: `3 BHK${dot}1,200 sq ft`, start: '12 June 2024', dur: '90 days', scope: 'Civil demolition, false ceiling, woodwork, electrical', gallery: ['f6063131', 'db998d60', '57696cbc', '31db9016'] },
  { slug: 'lake-town', name: 'Lake Town Residence', cat: 'Residential', kind: '2 BHK', meta: `2 BHK${dot}925 sq ft${dot}50 days`, img: '8b6ee33e', location: 'Lake Town, Kolkata', size: `2 BHK${dot}925 sq ft`, start: '6 January 2026', dur: '50 days', scope: 'False ceiling, woodwork, electrical', gallery: ['49c69a45', 'd1023efb', '9e924d6c'] },
  { slug: 'kasba-kitchen', name: 'Kasba Kitchen', cat: 'Kitchen', kind: null, meta: `Kitchen${dot}300 sq ft${dot}30 days`, img: '249127eb', location: 'Kasba, Kolkata', size: `Kitchen${dot}300 sq ft`, start: '6 January 2026', dur: '30 days', scope: 'False ceiling, woodwork, electrical', gallery: ['2d96f46f', 'a304a79d', 'f7deea23'] },
  { slug: 'howrah', name: 'Howrah Residence', cat: 'Residential', kind: '2 BHK', meta: `2 BHK${dot}930 sq ft${dot}55 days`, img: '90198f35', location: 'Howrah', size: `2 BHK${dot}930 sq ft`, start: null, dur: '55 days', scope: 'False ceiling, electrical, woodwork, flooring', gallery: ['7cef2007', '365c15b6'] },
];

const POSTS = [
  { slug: 'three-layers-of-light', cat: 'Lighting', read: '4 min read', title: 'The three layers of light every room needs', excerpt: 'Ambient, accent and task lighting each do a different job. Here is how they work together.', img: '5b8dba3b' },
  { slug: 'warm-vs-cool-light', cat: 'Lighting', read: '5 min read', title: 'Warm vs cool light: choosing the right colour temperature', excerpt: 'How the Kelvin scale decides whether a room feels cozy or crisp.', img: '91f9e863' },
  { slug: 'types-of-light-fixtures', cat: 'Fixtures', read: '7 min read', title: 'Types of light fixtures: a complete guide', excerpt: '17 fixture types, from recessed downlights to chandeliers, and where each one works best.', img: 'f450848c' },
];

const VIDEOS = [
  { img: 'b319c1cd', player: '6137636d', dur: '2:00', quote: 'I was in Delhi, yet the team guided me through every stage. I am truly satisfied.', name: 'Sanjay Kumar Kundu', sub: `IT professional${dot}Kolkata flat${dot}Based in Delhi`, video: 'AUTO' },
  { img: '4e0a46d5', player: '1a765f7f', dur: '1:16', quote: 'The material, design and finishing were very good.', name: 'Partha Sarathi Mondal', sub: `2 BHK${dot}Dakshineswar${dot}Civil engineer`, video: 'AUTO' },
  { img: 'ea126b0f', player: '854ca387', dur: '0:30', quote: 'Everything was done flawlessly. I would recommend them to everyone.', name: 'Tania Ghosh', sub: `Home interior${dot}Kolkata`, video: 'AUTO' },
];
// Full testimonial videos (with sound) replace the 8-second Figma previews when present: see tools/add-video.sh
const VIDEO_DIR = path.join(ROOT, 'static/assets/video');
const VIDEO_META = (() => { try { return JSON.parse(fs.readFileSync(path.join(VIDEO_DIR, 'videos.json'), 'utf8')); } catch (e) { return {}; } })();
VIDEOS.forEach((v, i) => {
  const n = i + 1;
  if (fs.existsSync(path.join(VIDEO_DIR, `testimonial-${n}.mp4`))) {
    v.video = `/assets/video/testimonial-${n}.mp4`;
    if (fs.existsSync(path.join(VIDEO_DIR, `testimonial-${n}.webp`))) v.poster = `/assets/video/testimonial-${n}.webp`;
    const m = VIDEO_META[n];
    if (m) { v.dur = m.dur || m; if (m.w && m.h) v.shape = m.w > m.h ? 'landscape' : 'portrait'; }
  } else {
    v.video = `/assets/video/${v.player}.mp4`;
  }
});
const plain = (s) => s.replace(/&nbsp;/g, ' ').replace(/\s+·\s+/g, ' · ');

const projectCard = (p, i, wide) => `
<a class="card-media card-project${wide ? ' card-project--wide' : ''}" href="/projects/${p.slug}/" data-cat="${p.cat.toLowerCase()}" data-reveal style="--i:${i}">
  <div class="card-media__img">${img(wide ? p.img : (p.gridImg || p.img), p.name, wide ? 620 : 400, 460)}</div>
  <div class="card-media__meta">
    <div class="stack" style="gap:6px"><h3 class="h3">${p.name}</h3><p class="small muted">${p.meta}</p></div>
    ${eyebrow(p.cat)}
  </div>
</a>`;

const blogCard = (p, i, wide) => `
<a class="card-media card-blog${wide ? ' card-blog--wide' : ''}" href="/blog/${p.slug}/" data-cat="${p.cat.toLowerCase()}" data-reveal style="--i:${i}">
  <div class="card-media__img">${img(p.img, '', wide ? 620 : 400, 280)}</div>
  ${eyebrow(`${p.cat}${dot}${p.read}`)}
  <h3 class="h3">${p.title}</h3>
  <p class="small">${p.excerpt}</p>
  <span class="link-arrow">Read article${I.arrow}</span>
</a>`;

const vtCard = (v) => `
<button type="button" class="vt-card" data-video="${v.video}" data-shape="${v.shape || 'portrait'}" data-poster="${v.poster || imgSrc(v.player)}" data-name="${esc(v.name)}" data-sub="${esc(plain(v.sub))}" data-quote="“${esc(v.quote)}”" aria-label="Play video: ${esc(v.name)}">
  ${img(v.img, '', 400, 711)}
  <span class="vt-card__scrim"></span>
  <span class="vt-card__top"><span class="tag">Client story</span><span class="duration">${v.dur}</span></span>
  <span class="vt-card__bottom">
    <span class="play">${I.play}</span>
    <span class="h3">“${v.quote}”</span>
    <span class="rule"></span>
    <span class="stack" style="gap:2px"><span class="vt-card__name">${v.name}</span><span class="vt-card__sub">${v.sub}</span></span>
  </span>
</button>`;

const lightbox = `
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Client video" aria-hidden="true">
  <div class="lightbox__box">
    <div class="lightbox__head"><div><p data-lb-name></p><p data-lb-sub></p></div><button type="button" class="lightbox__close" aria-label="Close video">${I.close}</button></div>
    <div class="lightbox__player"></div>
  </div>
</div>`;
const zoomBox = `<div class="img-zoom" id="img-zoom" aria-hidden="true"><img src="" alt=""></div>`;

const vtSection = (home) => `
<section class="${home ? 'section--sm bg-paper' : 'section--sm bg-paper'}" data-vt>
  <div class="wrap">
    ${home ? `<div class="vt-head">
      <div class="stack g-20" data-reveal>
        ${eyebrow(`Client stories${dot}On video`)}
        <h2 class="h1">Hear it from the homes<br>we have handed over.</h2>
        <p class="lead">Real clients, real sites. Short stories on how the design, the numbers and the handover went.</p>
      </div>
      <div class="vt-controls" data-reveal><button class="icon-btn icon-btn--dark" type="button" data-vt-prev aria-label="Previous story">${I.prev}</button><button class="icon-btn icon-btn--dark" type="button" data-vt-next aria-label="Next story">${I.next}</button></div>
    </div>` : `<div class="vt-head" style="margin-bottom:32px;align-items:center;flex-direction:row">${eyebrow(`Video stories${dot}3 clients`)}<div class="vt-controls"><button class="icon-btn icon-btn--dark" type="button" data-vt-prev aria-label="Previous story">${I.prev}</button><button class="icon-btn icon-btn--dark" type="button" data-vt-next aria-label="Next story">${I.next}</button></div></div>`}
    <div class="vt-track" data-reveal>${VIDEOS.map(vtCard).join('')}</div>
    ${home ? `<div class="progress"><div class="progress__bar"><span></span></div><p class="small muted">3 stories</p>${linkArrow('All testimonials', '/testimonials/')}</div>` : `<div class="progress"><div class="progress__bar"><span></span></div></div>`}
  </div>
</section>`;

/* ---------- pages ---------- */
const pages = {};

/* HOME */
const SLIDES = [['f64d616b', 'Living room'], ['d5a931d4', 'Dining'], ['125c495f', 'Bedroom'], ['fccffe16', 'Pooja corner']];
const SERVICES6 = [
  ['01', 'Space &amp; Architectural Planning', 'Layouts measured, tested and drawn around how you actually live.'],
  ['02', '3D Modelling &amp; Visualization', 'See every room, finish and light condition before work begins.'],
  ['03', 'Furniture, Carpentry &amp; Soft Furnishing', 'Custom joinery and furnishing, built to fit and made to last.'],
  ['04', 'Lighting &amp; Electrical Design', 'Layered lighting and safe, engineered electrical layouts.'],
  ['05', 'Civil Work', 'Structural changes, masonry and finishing handled in-house.'],
  ['06', 'Home Automation &amp; AV', 'Smart lighting, climate, security and entertainment, integrated.'],
];
const svcCard = ([n, t, d], i) => `<div class="card-service" data-reveal style="--i:${i}">${eyebrow(n)}<h3 class="h3">${t}</h3><p class="small">${d}</p></div>`;

pages['index.html'] = layout({
  title: 'End2End Interior | Interior design & execution in Kolkata',
  desc: 'Residential interior design and end-to-end execution in Kolkata. Defined scope, transparent BOQ and a committed project schedule, from measurement to handover.',
  active: '/',
  body: `
<section class="hero-wrap">
  <div class="hero">
    <div class="hero__copy">
      <p class="eyebrow" data-hero style="--i:0">Interior design &amp; execution${dot}Kolkata</p>
      <h1 class="hero__title" data-hero style="--i:1">Beautifully designed.<br>Thoughtfully delivered,<br>End to End.</h1>
      <p class="lead" data-hero style="--i:2;max-width:520px">We are a professional interior design team specialising in residential interiors. We take your space from the initial measurements to the final handover, with a defined scope, a transparent BOQ and a committed project schedule.</p>
      <div class="hero__actions" data-hero style="--i:3"><a class="btn" href="/contact/">Book a Free Consultation</a>${linkArrow('View our projects', '/projects/')}</div>
    </div>
    <div class="carousel" data-carousel aria-roledescription="carousel" aria-label="Featured rooms">
      ${SLIDES.map(([h, c], i) => `<div class="carousel__slide${i === 0 ? ' is-active' : ''}" data-caption="0${i + 1} / 04  ·  ${c}" role="group" aria-roledescription="slide" aria-label="${i + 1} of 4">${img(h, c, 620, 760, i === 0)}</div>`).join('\n      ')}
      <div class="carousel__scrim"></div>
      <div class="carousel__ui">
        <div class="carousel__arrows"><button class="icon-btn" type="button" data-prev aria-label="Previous slide">${I.prev}</button><button class="icon-btn" type="button" data-next aria-label="Next slide">${I.next}</button></div>
        <div class="carousel__meta"><p class="carousel__caption" aria-live="polite">01 / 04&nbsp;&nbsp;·&nbsp;&nbsp;Living room</p><div class="dots">${SLIDES.map((s, i) => `<button type="button" aria-label="Go to slide ${i + 1}" aria-current="${i === 0}"></button>`).join('')}</div></div>
      </div>
    </div>
  </div>
</section>

<section class="promise">
  <div class="wrap">
    <ul class="promise__list">
      <li class="promise__item" data-promise style="--i:0"><span class="promise__icon">${I.cal}<b>45</b></span>Delivery in 45 days*</li>
      <li class="promise__item" data-promise style="--i:1"><span class="promise__icon">${I.rupee}</span>No hidden costs</li>
      <li class="promise__item" data-promise style="--i:2"><span class="promise__icon promise__icon--shield">${I.shield}<b>10</b></span>Flat 10-year warranty</li>
    </ul>
    <a class="btn" href="/contact/" data-promise style="--i:3">Get Personalized Advice</a>
  </div>
</section>

<section class="stats" aria-label="Key numbers">
  <div class="wrap" data-stagger>
    <div class="stat" data-reveal><span class="num" data-count="18">18</span><p>Years of business<br>operations</p></div>
    <div class="stat" data-reveal><span class="num" data-count="2008" data-from="2000">2008</span><p>Our journey<br>began</p></div>
    <div class="stat" data-reveal><span class="num" data-count="17">17</span><p>Services handled<br>under one roof</p></div>
    <div class="stat" data-reveal><span class="num" data-count="1">1</span><p>Accountable team from<br>design to handover</p></div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="split__img" data-reveal>${img('4add0778', 'The founders reviewing drawings at a site', 520, 640)}</div>
    <div class="split__copy" data-stagger>
      <div data-reveal>${eyebrow('About us')}</div>
      <h2 class="h1" data-reveal>Founded by three engineers from reputed Institutions.</h2>
      <p class="lead" data-reveal>Our journey began in 2008 with an organisation engaged in civil and electrical infrastructure. Years of engineering, project planning, quality management and end-to-end delivery shaped how we work.</p>
      <p class="body" data-reveal>In 2022 we brought that discipline home. End2End Interior creates spaces that balance aesthetics, function and engineering excellence, and then executes them with the same rigour.</p>
      <div data-reveal>${linkArrow('Read our story', '/about/')}</div>
    </div>
  </div>
</section>

<section class="section bg-white">
  <div class="wrap">
    <div class="sec-head"><div class="stack g-20" data-reveal>${eyebrow('What we do')}<h2 class="h1">All services.<br>One accountable team.</h2></div><div data-reveal>${linkArrow('All services', '/services/')}</div></div>
    <div class="svc-grid">${SERVICES6.map(svcCard).join('')}</div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="sec-head"><div class="stack g-20" data-reveal>${eyebrow('Our process')}<h2 class="h1">Eleven steps, one clear path<br>from lead to handover.</h2></div><div data-reveal>${linkArrow('See the full process', '/process/')}</div></div>
    <div class="grid-4">
      ${[['Phase I', 'Understand', 'Initial meeting, proposal with estimated charges and detailed site measurement.'], ['Phase II', 'Design', 'Space planning, concept and moodboard, then 2D drawings and 3D models.'], ['Phase III', 'Finalise', 'Materials and finishes locked, with a final BOQ and project schedule.'], ['Phase IV', 'Execute', 'On-site coordination, quality checks and a clean, on-time handover.']].map(([a, b, c], i) => `<div class="phase" data-reveal style="--i:${i}">${eyebrow(a, 'eyebrow--muted')}<h3 class="h2">${b}</h3><p class="body">${c}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section bg-white">
  <div class="wrap">
    <div class="sec-head"><div class="stack g-20" data-reveal>${eyebrow('Selected work')}<h2 class="h1">Homes we have<br>designed and delivered.</h2></div><div data-reveal>${linkArrow('View all projects', '/projects/')}</div></div>
    <div class="grid-2">${PROJECTS.slice(0, 2).map((p, i) => projectCard(p, i, true)).join('')}</div>
  </div>
</section>

${vtSection(true)}

<section class="section bg-beige">
  <div class="wrap quote-hero" data-stagger>
    <div data-reveal>${eyebrow('Client words', 'eyebrow--ink')}</div>
    <blockquote class="h1 text-balance" data-reveal>“They treated our home like an engineering project. Every drawing, every rupee and every date was clear from day one.”</blockquote>
    <p class="body" data-reveal>Ananya &amp; Rohit Sen${dot}3 BHK, New Town</p>
    <div data-reveal>${linkArrow('More testimonials', '/testimonials/')}</div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="sec-head"><div class="stack g-20" data-reveal>${eyebrow('Journal')}<h2 class="h1">Notes from the studio<br>and the site.</h2></div><div data-reveal>${linkArrow('Read the blog', '/blog/')}</div></div>
    <div class="grid-3">${POSTS.map((p, i) => blogCard(p, i)).join('')}</div>
  </div>
</section>
${ctaBand}
${lightbox}`,
});

/* ABOUT */
pages['about/index.html'] = layout({
  title: 'About Us | End2End Interior',
  desc: 'Founded by three engineers in 2008, End2End Interior brings infrastructure discipline to residential interiors in Kolkata.',
  active: '/about/',
  body: `
${pageHero('About Us', 'Creators by passion.<br>Designers by choice.', 'A Kolkata-based interior design and execution company, founded by three engineers and leading a team of architects and designers.')}
<div class="wrap"><div class="wide-img" data-reveal>${img('5fecafaa', 'Inside the End2End Interior studio', 1280, 620, true)}</div></div>
<section class="section">
  <div class="wrap two-col">
    <div class="stack g-20" data-reveal>${eyebrow('Our story')}<h2 class="h1">Where experience meets thoughtful design.</h2></div>
    <div class="stack g-24" data-stagger>
      <p class="lead" data-reveal>At End2End Interior, we believe a beautiful home is the result of thoughtful design and exceptional execution. Based in Kolkata, we specialise in residential interior design and end-to-end project delivery, backed by vast professional experience.</p>
      <p class="body" data-reveal>Founded in 2008 by three engineers from premier institutions, our journey began in civil and electrical infrastructure. Over the years, we built a strong foundation in project planning, execution, quality management and coordinated project delivery.</p>
      <p class="body" data-reveal>In 2022, we extended this expertise into home interiors, bringing together creative vision, practical functionality, careful material selection and disciplined on-site execution.</p>
    </div>
  </div>
</section>
<section class="section--sm bg-white">
  <div class="wrap stack" style="gap:80px">
    <div data-reveal>${eyebrow('Milestone')}</div>
    <div class="stack g-16" style="max-width:820px" data-reveal>
      <p class="num">2008 till date</p>
      <h3 class="h3">Infrastructure roots</h3>
      <p class="body">The organisation embarks on its journey in infrastructure development, undertaking projects from concept to completion, with a commitment to quality and reliability. Project planning, execution and quality management refined across sites, teams and timelines, under one roof.</p>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="stack g-20" style="max-width:800px;margin-bottom:80px" data-reveal>${eyebrow('The founders')}<h2 class="h1">Three engineers. One way of working.</h2></div>
    <div class="grid-3">
      ${[['Design &amp; Planning'], ['Engineering &amp; MEP'], ['Execution &amp; Delivery']].map(([r], i) => `<div class="founder" data-reveal style="--i:${i}"><div class="ph">${I.user}<span>Founder photo, to be supplied</span></div><h3 class="h3">Founder Name</h3><p class="small">Co-founder${dot}${r}</p>${eyebrow('I.I.T. Kharagpur', 'eyebrow--muted')}</div>`).join('')}
    </div>
  </div>
</section>
<section class="section bg-cocoa values">
  <div class="wrap">
    <div class="stack g-20" style="max-width:800px;margin-bottom:90px" data-reveal>${eyebrow('What we stand for')}<h2 class="h1" style="color:#fff">Aesthetics, function,<br>engineering, execution.</h2></div>
    <div class="grid-4">
      ${[['01', 'Engineering precision', 'Every design is checked against structure, services and site realities before you approve it.'], ['02', 'Design that serves', 'Beautiful rooms that also work for your routine, your storage and your budget.'], ['03', 'Transparent numbers', 'Estimates up front, a detailed BOQ before work starts, and no surprise line items.'], ['04', 'One accountable team', 'Design, procurement and site execution run by the same people, start to finish.']].map(([n, t, d], i) => `<div class="stack g-16" data-reveal style="--i:${i}">${eyebrow(n)}<h3 class="h3">${t}</h3><p class="body">${d}</p></div>`).join('')}
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap stack g-32" style="align-items:flex-start" data-stagger>
    <div data-reveal>${eyebrow('Next')}</div>
    <h2 class="h1" data-reveal>See how we take a space<br>from brief to handover.</h2>
    <div data-reveal>${linkArrow('Explore our services', '/services/')}</div>
  </div>
</section>`,
});

/* SERVICES */
const GROUPS = [
  ['plan-design', '01', 'Plan &amp; Design', 'We start with listening and measuring, then design on paper and in 3D until every room is resolved.', '7ca3b581', '', [['01', 'Client Brief &amp; Consultation', 'Understanding your lifestyle, priorities, timeline and budget before anything is drawn.'], ['02', 'Site Survey &amp; Measurement', 'Precise on-site measurement of walls, levels, openings and existing services.'], ['03', 'Space &amp; Architectural Planning', 'Furniture layouts and spatial planning that make every square foot work.'], ['04', '3D Modelling &amp; Visualization', 'Photo-real views of each room so you approve finishes with confidence.']]],
  ['build-services', '02', 'Build &amp; Services', 'The engineering backbone of your home, done to code and coordinated with the design.', 'c52100d6', 'bg-white', [['05', 'Civil Work', 'Wall changes, masonry, waterproofing and structural finishing.'], ['06', 'Lighting &amp; Electrical Design', 'Layered lighting plans and safe, load-calculated electrical layouts.'], ['07', 'Plumbing &amp; Fittings', 'Concealed lines, sanitaryware and fittings installed and pressure-tested.'], ['08', 'Air Conditioning', 'Placement, ducting and drainage planned for comfort and clean ceilings.'], ['09', 'Doors &amp; Windows', 'Frames, shutters and glazing selected for security, sound and light.'], ['10', 'Home Automation &amp; AV', 'Smart lighting, climate, security and home theatre, fully integrated.']]],
  ['surfaces-finishes', '03', 'Surfaces &amp; Finishes', 'The layer you touch every day, detailed for Kolkata’s climate and built to age well.', 'b81023fd', '', [['11', 'Wall, Floor &amp; Ceiling Design', 'False ceilings, flooring and feature walls designed as one composition.'], ['12', 'Paint &amp; Wallpaper', 'Surface preparation, finishes and wallcoverings applied to specification.'], ['13', 'Stone, Metal &amp; Glass Work', 'Countertops, cladding, railings and partitions fabricated to measure.']]],
  ['furnish-style', '04', 'Furnish &amp; Style', 'Built-in and loose furniture made for your space, then styled so it feels lived in from day one.', '29f8bbd2', 'bg-white', [['14', 'Furniture, Carpentry &amp; Soft Furnishing', 'Wardrobes, kitchens and custom pieces, plus curtains, upholstery and rugs.'], ['15', 'Decoration &amp; Styling', 'Art, accessories and plants selected and placed for the final finish.']]],
  ['deliver', '05', 'Deliver', 'One team managing vendors, materials and the site, so you have one point of contact.', 'c0735e49', '', [['16', 'Supplies &amp; Vendor Management', 'Sourcing, quality checks and on-time delivery of every material.'], ['17', 'Site Execution &amp; Project Management', 'Daily supervision, quality control and progress reporting through to handover.']]],
];
const INDEX = [['Client Brief &amp; Consultation', 'plan-design'], ['Site Survey &amp; Measurement', 'plan-design'], ['Space &amp; Architectural Planning', 'plan-design'], ['3D Modelling &amp; Visualization', 'plan-design'], ['Supplies &amp; Vendor Management', 'deliver'], ['Lighting &amp; Electrical Design', 'build-services'], ['Furniture, Carpentry &amp; Soft Furnishing', 'furnish-style'], ['Doors &amp; Windows', 'build-services'], ['Wall, Floor &amp; Ceiling Design', 'surfaces-finishes'], ['Civil Work', 'build-services'], ['Paint &amp; Wallpaper', 'surfaces-finishes'], ['Stone, Metal &amp; Glass Work', 'surfaces-finishes'], ['Plumbing &amp; Fittings', 'build-services'], ['Air Conditioning', 'build-services'], ['Decoration &amp; Styling', 'furnish-style'], ['Home Automation &amp; AV', 'build-services'], ['Site Execution &amp; Project Management', 'deliver']];
pages['services/index.html'] = layout({
  title: 'Services | End2End Interior',
  desc: '17 interior design and execution services under one roof in Kolkata: planning, 3D, civil, electrical, carpentry, finishes, styling and project management.',
  active: '/services/',
  body: `
${pageHero('Services', 'All services.<br>One accountable team.', 'From the first design consultation to the final finishing touches, we bring every aspect of your home interiors together under one roof. Thoughtful design, careful material selection, skilled workmanship and disciplined on-site execution, all managed by one accountable team.')}
<section class="bg-white" style="padding-block:80px">
  <div class="wrap stack g-24">
    <div data-reveal>${eyebrow('At a glance')}</div>
    <div class="chips-index" data-reveal>${INDEX.map(([t, a]) => `<a class="chip" href="#${a}">${t}</a>`).join('')}</div>
  </div>
</section>
${GROUPS.map(([id, n, t, d, im, bg, cards]) => `
<section class="section ${bg}" id="${id}">
  <div class="wrap svc-group">
    <div class="svc-group__intro" data-reveal>
      <p class="num">${n}</p>
      <h2 class="h1">${t}</h2>
      <p class="body">${d}</p>
      <div class="svc-group__img">${img(im, '', 400, 300)}</div>
    </div>
    <div class="svc-group__cards">${cards.map(svcCard).join('')}</div>
  </div>
</section>`).join('')}
${ctaBand}`,
});

/* PROCESS */
const step = ([n, t, d], i) => `<div class="step" data-reveal style="--i:${i}"><p class="num">${n}</p><div class="step__copy"><h3 class="h3">${t}</h3><p class="body">${d}</p></div></div>`;
const stage = (id, bg, label, title, text, im, alt, steps) => `
<section class="section ${bg}" id="${id}">
  <div class="wrap stage">
    <div class="stage__intro" data-reveal>${eyebrow(label)}<h2 class="h1">${title}</h2><p class="body">${text}</p><div class="stage__img">${img(im, alt, 440, 320)}</div></div>
    <div>${steps.map(step).join('')}</div>
  </div>
</section>`;
const milestone = (id, title, text) => `<section class="milestone" id="${id}"><div class="wrap stack g-16" data-reveal>${eyebrow('Milestone', 'eyebrow--ink')}<h2 class="h1">${title}</h2><p class="lead">${text}</p></div></section>`;
pages['process/index.html'] = layout({
  title: 'Our Process | End2End Interior',
  desc: 'Eleven steps from first call to handover: onboarding, design, execution and quality check, with a final BOQ and dated schedule.',
  active: '/process/',
  body: `
${pageHero('Our Process', 'A clear path from<br>first call to handover.', 'Our onboarding and design process follows the same discipline as an engineering project. You always know what stage you are in, what comes next and what it will cost.')}
<section class="stage-overview">
  <div class="wrap"><ol data-stagger>
    ${[['Stage 01', 'Onboarding', 'Steps 01 to 04', 'onboarding'], ['Milestone', 'Project confirmation', 'Scope and fee agreed', 'confirmation'], ['Stage 02', 'Designing', 'Steps 05 to 09', 'designing'], ['Stage 03', 'Execution', 'Step 10', 'execution'], ['Stage 04', 'Quality check', 'Step 11', 'quality-check'], ['Milestone', 'Handover', 'Keys and documents handed over', 'handover']].map(([a, b, c, id]) => `<li data-reveal><a href="#${id}">${eyebrow(a)}<span class="t">${b}</span><p>${c}</p></a></li>`).join('')}
  </ol></div>
</section>
${stage('onboarding', '', 'Stage 01', 'Onboarding', 'Getting to know you, your space and your budget, before you commit to anything.', '5b3cb115', 'Engineer measuring a site', [['01', 'Lead', 'You reach out by call, form or referral. We set up a time that suits you.'], ['02', 'Initial client meeting', 'We understand your requirements, routine, style preferences, timeline and budget.'], ['03', 'Proposal with estimated charges', 'A written proposal with scope, design fee and an estimated execution cost.'], ['04', 'Detailed site measurement', 'Our engineers measure walls, levels, openings, beams and existing services on site.']])}
${milestone('confirmation', 'Project confirmation', 'Scope, fee and timeline are signed off. Design work begins.')}
${stage('designing', 'bg-white', 'Stage 02', 'Designing', 'Your home resolved on paper and in 3D, then priced line by line before a single wall is touched.', '2e89bfbc', 'Moodboard and material samples', [['05', 'Furniture layout &amp; space planning', 'Zoning, circulation and furniture placement tested for every room.'], ['06', 'Concept design &amp; moodboard', 'Palette, materials and references that set the look and feel.'], ['07', '2D drawings &amp; 3D modelling', 'Working drawings for every trade, and 3D views for your approval.'], ['08', 'Materials &amp; finishes finalisation', 'Samples reviewed together, then every finish locked and documented.'], ['09', 'Final BOQ &amp; project schedule', 'A detailed bill of quantities and a dated schedule you can hold us to.']])}
${stage('execution', '', 'Stage 03', 'Execution', 'One team on site, from civil work to styling, with regular progress updates.', '32809e17', 'Site execution in progress', [['10', 'Execution coordination', 'Site supervision, vendor coordination and progress updates at every stage, from civil work to styling.']])}
${stage('quality-check', 'bg-white', 'Stage 04', 'Quality check', 'Before we hand over, every room is inspected against the approved drawings, BOQ and finishes. Snags are listed and fixed.', '7338bd1b', 'Finished room ready for inspection', [['11', 'Quality check (QC)', 'Every finish, fitting and service is checked against the drawings and BOQ, and any snag is fixed before handover.']])}
${milestone('handover', 'Handover', 'Keys, warranties and drawings handed over. Your home is ready to live in.')}
<section class="section--sm bg-oat">
  <div class="wrap">
    <div class="stack g-20" style="max-width:800px;margin-bottom:70px" data-reveal>${eyebrow('What you receive')}<h2 class="h1">Documents you can hold us to.</h2></div>
    <div class="receive-grid">${['Proposal &amp; estimate', 'Measured site drawings', 'Furniture layout plan', 'Concept moodboard', '2D working drawings', '3D room visuals', 'Final BOQ', 'Project schedule'].map((t, i) => `<div class="receive" data-reveal style="--i:${i}">${I.check}<p class="h4">${t}</p></div>`).join('')}</div>
  </div>
</section>
${ctaBand}`,
});

/* PROJECTS */
const SITE_PHOTOS = ['d740e09a', '8bfa3ee2', 'e7873f99', 'a02a0665', '099d861a', '0806a1c4', 'c83f4cfc', '329f47f7'];
const fp = PROJECTS[0];
pages['projects/index.html'] = layout({
  title: 'Projects | End2End Interior',
  desc: 'Homes designed and delivered by End2End Interior across Kolkata: Ballygunge, Dumdum, Lake Town, Kasba and Howrah.',
  active: '/projects/',
  body: `
${pageHero('Projects', 'Designed by us.<br>Built by us.', 'Homes we have taken from first measurement to final handover across Kolkata. Real projects, real timelines.')}
<div class="wrap">
  <a class="featured" href="/projects/${fp.slug}/" data-reveal>
    <div class="featured__img">${img(fp.img, fp.name, 820, 600, true)}</div>
    <div class="featured__copy">
      ${eyebrow(`Featured${dot}Residential`)}
      <h2 class="h1">${fp.name}</h2>
      <p class="body">A thoughtfully designed residence that balances comfort, functionality and timeless elegance.</p>
      <dl class="facts-mini"><div><dt>Size</dt><dd>${fp.size}</dd></div><div><dt>Scope</dt><dd>Civil, flooring, false ceiling, woodwork, electrical</dd></div><div><dt>Timeline</dt><dd>${fp.dur}</dd></div></dl>
      <span class="link-arrow" style="width:fit-content">View case study${I.arrow}</span>
    </div>
  </a>
</div>
<section class="section--sm bg-white">
  <div class="wrap">
    <div class="filter-head" data-reveal><h2 class="h2">All projects</h2><div class="chips" data-filter="#project-grid" role="group" aria-label="Filter projects"><button class="chip" type="button" data-cat="all" aria-pressed="true">All</button><button class="chip" type="button" data-cat="residential" aria-pressed="false">Residential</button><button class="chip" type="button" data-cat="kitchen" aria-pressed="false">Kitchen</button></div></div>
    <div class="grid-3" id="project-grid" style="row-gap:56px">${PROJECTS.map((p, i) => projectCard(p, i % 3)).join('')}</div>
  </div>
</section>
<section class="section--sm">
  <div class="wrap">
    <div class="stack g-16" style="max-width:640px;margin-bottom:48px" data-reveal>${eyebrow('From our sites')}<h2 class="h1">Other site photos</h2><p class="lead">More rooms, details and finishes from homes we have delivered.</p></div>
    <div class="photo-grid">${SITE_PHOTOS.map((h, i) => `<figure data-reveal style="--i:${i % 4}">${img(h, 'Site photo from a delivered home', 290, 360)}</figure>`).join('')}</div>
  </div>
</section>
${ctaBand}
${zoomBox}`,
});

PROJECTS.forEach((p, idx) => {
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  const facts = [['Location', p.location], ['Size', p.size], p.start ? ['Start date', p.start] : null, ['Duration', p.dur], ['Scope of work', p.scope]].filter(Boolean);
  pages[`projects/${p.slug}/index.html`] = layout({
    title: `${p.name} | End2End Interior`,
    desc: `${p.name}: ${plain(p.size)}, ${p.dur}. ${p.scope}. Designed and delivered by End2End Interior.`,
    active: '/projects/',
    body: `
<section class="project-hero">
  <div class="wrap">
    <p class="crumbs" data-reveal><a href="/">Home</a>${dot}<a href="/projects/">Projects</a>${dot}${p.name}</p>
    <div class="stack g-24">
      <div data-reveal style="--i:1">${eyebrow(p.kind ? `${p.cat}${dot}${p.kind}` : p.cat)}</div>
      <h1 class="display-xl" data-reveal style="--i:2">${p.name}</h1>
    </div>
    <dl class="facts" data-reveal style="--i:3">${facts.map(([k, v]) => `<div><dt class="eyebrow">${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  </div>
</section>
<div class="wrap"><div class="hero-img" data-reveal>${img(p.img, p.name, 1280, 760, true)}</div></div>
${p.brief ? `<section class="section"><div class="wrap two-col" style="grid-template-columns:repeat(2,minmax(0,1fr))">
  <div class="stack g-20" data-reveal>${eyebrow('Our brief')}<h2 class="h2">A thoughtfully designed residence that balances comfort, functionality and timeless elegance.</h2></div>
  <div class="stack g-20" data-reveal style="--i:1">${eyebrow('Our approach')}<h3 class="h3">Designing harmony through thoughtful planning and timeless aesthetics.</h3><p class="body">We focused on enhancing spatial flow, maximising natural light, and integrating warm materials, elegant finishes and functional details to create a cohesive, sophisticated and comfortable living space.</p></div>
</div></section>` : '<div style="height:96px"></div>'}
<section class="section--sm bg-white">
  <div class="wrap stack g-40">
    <div data-reveal>${eyebrow('Project gallery')}</div>
    <div class="gallery gallery--${p.gallery.length === 3 ? 3 : 2}">${p.gallery.map((h, i) => `<figure data-reveal style="--i:${i}">${img(h, `${p.name}, photo ${i + 1}`, 620, 465)}</figure>`).join('')}</div>
  </div>
</section>
<nav class="proj-nav" aria-label="Project navigation"><div class="wrap">
  <a href="/projects/">${eyebrow('Back', 'eyebrow--muted')}<span class="h3">All projects</span></a>
  <a href="/projects/${next.slug}/">${eyebrow('Next project', 'eyebrow--muted')}<span class="h3">${next.name}${I.next}</span></a>
</div></nav>
${ctaBand}
${zoomBox}`,
  });
});

/* TESTIMONIALS */
const TESTI = [
  ['They treated our flat like an engineering project. Every drawing, every rupee and every date was clear from day one, and they handed over on the day they promised.', 'Ananya &amp; Rohit Sen', '3 BHK, New Town'],
  ['Having one team for design, civil, electrical and carpentry saved us months of chasing contractors. We only ever made one phone call.', 'Sourav Mukherjee', 'Salt Lake Residence'],
  ['The 3D views were so accurate that walking into the finished living room felt like déjà vu. Nothing looked different from what we signed off.', 'Priyanka Das', '2 BHK, Rajarhat'],
  ['Our clinic had to open on a fixed date. They planned the electrical and AC around our equipment and delivered a week early.', 'Dr. Arindam Roy', 'Rajarhat Clinic'],
  ['They listened to how my parents actually live. Wider passages, better lighting, no clutter. It is a calmer home now.', 'Ishita Banerjee', 'Behala Family Home'],
  ['Clear estimates, no surprise line items, and a site that was cleaned every evening. That is rare in this city.', 'Kunal Agarwal', 'Park Street Studio Office'],
];
pages['testimonials/index.html'] = layout({
  title: 'Testimonials | End2End Interior',
  desc: 'What clients say about End2End Interior once the keys are handed back. Video stories and written testimonials from Kolkata homes and offices.',
  active: '/testimonials/',
  body: `
${pageHero('Testimonials', 'In our clients’<br>own words.', 'The best measure of an end-to-end promise is what people say once the keys are handed back.')}
${vtSection(false)}
<section class="proof"><div class="wrap" data-stagger>
  ${[['Fixed BOQ', 'Signed off before any work starts.'], ['Clear timeline', 'A dated schedule shared at sign-off.'], ['One contact', 'The same person from design to handover.'], ['Full handover', 'Warranties and drawings handed over.']].map(([a, b]) => `<div class="stack" style="gap:8px" data-reveal><p class="h2">${a}</p><p>${b}</p></div>`).join('')}
</div></section>
<section class="section--sm bg-oat">
  <div class="wrap">
    <div class="stack g-20" style="max-width:800px;margin-bottom:70px" data-reveal>${eyebrow('More stories')}<h2 class="h1">Homes, offices and the people in them.</h2></div>
    <div class="t-grid">${TESTI.map(([q, n, s], i) => `<figure class="t-card" data-reveal style="--i:${i % 3}"><span class="t-card__mark" aria-hidden="true">“</span><blockquote><p class="lead">${q}</p></blockquote><figcaption class="stack" style="gap:4px"><span class="h4">${n}</span><span class="small">${s}</span></figcaption></figure>`).join('')}</div>
  </div>
</section>
${ctaBand}
${lightbox}`,
});

/* BLOG */
const newsletter = `
<section class="newsletter"><div class="wrap">
  <div class="stack g-16" style="max-width:560px" data-reveal>${eyebrow('Newsletter')}<h2 class="h1">One useful email a month.</h2><p class="body">Guides, site diaries and material notes. No spam, unsubscribe any time.</p></div>
  <form name="newsletter" method="POST" data-netlify="true" netlify-honeypot="company" data-endpoint="${FORM_ENDPOINT}" data-success="toast" data-reveal>
    <input type="hidden" name="form-name" value="newsletter">
    <p class="sr-only"><label>Leave this empty <input name="company" tabindex="-1" autocomplete="off"></label></p>
    <label class="sr-only" for="nl-email">Your email address</label>
    <input id="nl-email" type="email" name="email" placeholder="Your email address" required autocomplete="email">
    <button class="btn" type="submit">Subscribe</button>
  </form>
</div></section>`;
const feat = POSTS[2];
pages['blog/index.html'] = layout({
  title: 'Blog | End2End Interior',
  desc: 'Practical guides on interior planning, lighting, materials and budgets, written by the engineers and designers at End2End Interior.',
  active: '/blog/',
  body: `
${pageHero('Blog', 'Notes from the studio<br>and the site.', 'Practical guides on planning, materials, budgets and the engineering behind good interiors. Written by the people who build them.')}
<section style="padding-bottom:156px"><div class="wrap">
  <a class="feature-article" href="/blog/${feat.slug}/" data-reveal>
    <div class="feature-article__img">${img(feat.img, '', 760, 500, true)}</div>
    <div class="stack g-24">${eyebrow(`Featured${dot}Fixtures${dot}7 min read`)}<h2 class="h1">${feat.title}</h2><p class="body">From recessed downlights and track lights to chandeliers and vanity lights. 17 fixture types and where each one works best.</p><span class="link-arrow" style="width:fit-content">Read article${I.arrow}</span></div>
  </a>
</div></section>
<section class="section--sm bg-white"><div class="wrap">
  <div class="filter-head" data-reveal><h2 class="h2">More articles</h2><div class="chips" data-filter="#post-grid" role="group" aria-label="Filter articles"><button class="chip" type="button" data-cat="all" aria-pressed="true">All</button><button class="chip" type="button" data-cat="lighting" aria-pressed="false">Lighting</button><button class="chip" type="button" data-cat="fixtures" aria-pressed="false">Fixtures</button></div></div>
  <div class="grid-2" id="post-grid" style="row-gap:56px">${POSTS.map((p, i) => blogCard(p, i % 2, true)).join('')}</div>
</div></section>
${newsletter}`,
});

const articleShell = (p, date, lead, heroImg, heroW, heroH, bodyHtml, afterBody = '') => layout({
  title: `${p.title} | End2End Interior`,
  desc: p.excerpt,
  active: '/blog/',
  extraHead: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, datePublished: '2026-11-10', author: { '@type': 'Organization', name: 'End2End Interior' }, publisher: { '@type': 'Organization', name: 'End2End Interior' }, url: `${SITE}/blog/${p.slug}/` })}</script>`,
  body: `
<article>
<header class="article-head"><div class="wrap"><div class="inner">
  <div data-reveal>${linkArrow('Back to the blog', '/blog/', 'link-arrow--back')}</div>
  <div data-reveal style="--i:1">${eyebrow(`${p.cat}${dot}${p.read}`)}</div>
  <h1 class="display text-balance" data-reveal style="--i:2">${p.title}</h1>
  <p class="lead" data-reveal style="--i:3">${lead}</p>
  <p class="small muted" data-reveal style="--i:4">By the End2End Interior team${dot}<time datetime="2026-11-10">${date}</time></p>
</div></div></header>
<div class="article-hero"><div class="wrap"><figure style="max-width:${heroW}px" data-reveal>${img(heroImg, '', heroW, heroH, true)}</figure></div></div>
<div class="wrap">${bodyHtml}</div>
${afterBody}
<div class="wrap"><div class="share">${eyebrow('Share')}<a href="https://wa.me/?text=${encodeURIComponent(p.title + ' ' + SITE + '/blog/' + p.slug + '/')}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(SITE + '/blog/' + p.slug + '/')}" target="_blank" rel="noopener">LinkedIn</a><button type="button" data-copy>Copy link</button></div></div>
</article>
<section class="section--sm bg-white"><div class="wrap">
  <h2 class="h1" style="margin-bottom:56px" data-reveal>Keep reading</h2>
  <div class="grid-2">${POSTS.filter((x) => x.slug !== p.slug).map((x, i) => blogCard(x, i, true)).join('')}</div>
</div></section>
${ctaBand}`,
});
const fig = (h, cap, w, hh) => `<figure style="max-width:${w}px" data-reveal>${img(h, cap, w, hh)}<figcaption>${cap}</figcaption></figure>`;
const pull = (t) => `<blockquote class="pull" data-reveal><p class="h2">${t}</p></blockquote>`;

pages['blog/three-layers-of-light/index.html'] = articleShell(POSTS[0], '10 November 2026', 'Ambient, accent and task lighting each do a different job. Here is how they work together.', '5b8dba3b', 560, 560, `
<div class="prose">
  <p class="lead" data-reveal>With so many types of lighting available, planning the light for a space can be confusing. Let us look at the three basic types of light in architecture, and which fixtures suit each purpose.</p>
  <h2 class="h2" data-reveal>1. Ambient lighting</h2>
  <p class="body" data-reveal>Ambient lighting is also called mood lighting or general lighting. It is soft, often diffused, and can mimic natural light. It may come from daylight or from light fixtures. It is gentle and relaxing, and it bounces off walls and ceilings to light as much of the space as possible.</p>
  <h2 class="h2" data-reveal>2. Accent lighting</h2>
  <p class="body" data-reveal>Accent lighting creates visual interest and adds drama to a space. It is used to spotlight sculptures, houseplants, paintings, bookcases, wall textures, outdoor landscaping and even drapery. It is a concentrated light meant to draw the eye to a focal point.</p>
  ${fig('f311eb15', 'Accent light on artwork and a textured feature wall.', 647, 473)}
  <h2 class="h2" data-reveal>3. Task lighting</h2>
  <p class="body" data-reveal>As the name suggests, task lighting helps you do specific things such as reading, writing, sewing, cooking, gaming or working through paperwork. It should be free of glare and shadow, yet bright enough to prevent eye strain. It adds focused light to a space that may already have ambient or accent lighting.</p>
  ${fig('eab34dad', 'Task light at the desk, bedside, mirror and kitchen counter.', 554, 554)}
  ${pull('Layer all three. Ambient for the base, task for the work, accent for the character.')}
</div>`);

const cmp = (cls, title, rows) => `<div class="${cls}"><h3 class="h3">${title}</h3><span class="swatch" aria-hidden="true"></span><dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`;
pages['blog/warm-vs-cool-light/index.html'] = articleShell(POSTS[1], '10 November 2026', 'Why some rooms feel cozy and others feel crisp, and how the Kelvin scale helps you pick the right light.', '91f9e863', 960, 640, `
<div class="prose">
  <p class="lead" data-reveal>Colour temperature is what separates warm light from cool light. Warm light gives a cozy, yellowish glow. Cool light looks crisper and more artificial, with a bluish tint.</p>
  <h2 class="h2" data-reveal>Measuring warmth: the Kelvin scale</h2>
  <p class="body" data-reveal>The Kelvin (K) scale measures how warm or cool a light looks. Warm light sits below about 3300K, with shades ranging from yellow to orange to red, or a warm white. Between 3500K and 4000K the light turns white, and this is called neutral light. Around 5000K and above, it reads as cool, with white to blue hues.</p>
  <h2 class="h2" data-reveal>Warm and cool, compared</h2>
  <div class="compare" data-reveal>
    ${cmp('warm', 'Warm lighting', [['Colour temperature', '3000K and below. Red, orange and yellow hues.'], ['Mood', 'Calming, cozy, intimate.'], ['Best rooms', 'Living rooms, bedrooms, dining rooms.'], ['Sleep', 'Less likely to interfere with sleep.'], ['Good for', 'Relaxing and socialising.'], ['Efficiency', 'Slightly less efficient.']])}
    ${cmp('cool', 'Cool lighting', [['Colour temperature', '5000K and above. White to blue hues.'], ['Mood', 'Energetic, alert, efficient.'], ['Best rooms', 'Offices, studios, bathrooms, kitchens.'], ['Sleep', 'Can disrupt sleep if used in the evening.'], ['Good for', 'Detailed tasks, reading, crafting.'], ['Efficiency', 'Slightly more efficient.']])}
  </div>
  <h2 class="h2" data-reveal>There is no hard rule</h2>
  <p class="body" data-reveal>There is no fixed rule for which colour temperature goes where. Choose based on your needs, your preferences and the space itself. Still, some patterns hold. In a kitchen, cool light makes sense because you need clear visibility. In a living room, you might want warm pendant lighting to bring warmth and coziness to conversation and time together.</p>
  ${pull('Cool where you work, warm where you unwind.')}
</div>`);

const FIXTURES = [
  ['1a4a540b', 'Ceiling', 'Recessed', 'Installed above the ceiling with the opening flush to it. Needs insulation so condensation does not drip into the fixture. Gives a narrow band of light in one direction and works for task, accent or ambient lighting.'],
  ['acd970d5', 'Kitchen &amp; shelves', 'Undercabinet', 'Fixed under kitchen cabinets or shelves to throw light straight down onto the counter or desk. Usually slim LED bars or pucks. Mostly used for task lighting.'],
  ['2b2ed278', 'Ceiling', 'Track', 'Suspended or mounted from the ceiling. A linear housing holds several heads that can be placed anywhere along the track and angled as needed. Often used for accent or task lighting.'],
  ['dbb9b615', 'Ceiling', 'Ceiling fixtures', 'Mounted directly to the ceiling for general ambient light. Common in living rooms, bedrooms, kitchens and hallways.'],
  ['dc4bfe14', 'Hanging', 'Chandelier', 'A decorative hanging fixture, often with multiple arms or tiers. Adds elegance to dining rooms, foyers and large living spaces.'],
  ['5f7b76a0', 'Hanging', 'Pendant lights', 'Hang from the ceiling on a cord, chain or rod. Ideal over kitchen islands, dining tables and entryways for focused or decorative light.'],
  ['a86eec5c', 'Wall', 'Wall-mounted fixtures', 'Attached directly to walls for both ambient and task light. Common in hallways, bathrooms and beside mirrors.'],
  ['5552cfe4', 'Wall', 'Wall sconces', 'Decorative wall lights that direct light up or down. They create soft ambient light and enhance the décor.'],
  ['e8d94054', 'Wall', 'Picture lights', 'Mounted above artwork or mirrors to highlight them. Focused light without glare.'],
  ['e4b3bd98', 'Portable', 'Portable lamps', 'Easy to move and plug into any outlet. Flexible light for reading, studying or accents.'],
  ['f104270a', 'Portable', 'Floor lamp', 'A tall, free-standing lamp for ambient or task light. Works well in living rooms and reading corners.'],
  ['efb4824c', 'Accent', 'Spotlight', 'Emits a focused beam to highlight specific areas or objects. Common in galleries, on stage and for accent lighting.'],
  ['735e9f20', 'Outdoor', 'Pathway lights', 'Outdoor fixtures along walkways and driveways. They improve safety and bring out the landscape.'],
  ['e53aa215', 'Accent', 'LED strip lights', 'Flexible circuit boards set with small LEDs. Used for decorative, accent and under-cabinet lighting.'],
  ['6206335c', 'Bathroom', 'Vanity light', 'Installed above or beside bathroom mirrors. Even light for grooming and makeup.'],
  ['4a305e39', 'Ceiling', 'Flush mount lights', 'Sit directly against the ceiling with no gap. Ideal for low ceilings and give wide, even light.'],
  ['fbc81ed9', 'Ceiling', 'Semi-flush mount lights', 'Hang slightly below the ceiling, leaving a small gap. Combine decorative appeal with good ambient light.'],
];
pages['blog/types-of-light-fixtures/index.html'] = articleShell(POSTS[2], '10 November 2026', '17 fixture types, from recessed downlights to chandeliers, and where each one works best.', 'f450848c', 728, 420, `
<div class="prose" style="padding-bottom:80px">
  <p class="lead" data-reveal>A light fixture, also known as a luminaire or light fitting, can hold one lamp or several. In LED fixtures the lamps are often hard-wired in place, while most other lamps sit in sockets so they are easy to replace.</p>
  <p class="body" data-reveal>Understanding the basics matters, because the type of fixtures you choose sets the ambience of the whole room. Here is a guide to the most common types and where each one works best.</p>
  ${fig('991b6ceb', 'Pendant and hanging fixtures in a lighting showroom.', 547, 365)}
</div>`, `
<section class="section--sm bg-white"><div class="wrap">
  <div class="stack g-16" style="max-width:900px;margin-bottom:56px" data-reveal>${eyebrow('The guide')}<h2 class="h1">17 fixture types and where to use them</h2></div>
  <div class="fixture-grid">${FIXTURES.map(([h, c, t, d], i) => `<div class="fixture" data-reveal style="--i:${i % 3}"><figure>${img(h, t, 400, 400)}</figure>${eyebrow(`${String(i + 1).padStart(2, '0')}${dot}${c}`)}<h3 class="h3">${t}</h3><p class="body">${d}</p></div>`).join('')}</div>
</div></section>`);

/* CONTACT */
const field = (id, label, type, ph, opts = {}) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" placeholder="${ph}"${opts.required ? ' required' : ''}${opts.attrs || ''}><span class="err">${opts.err || 'Please fill this in.'}</span></div>`;
const FAQS = [
  ['Is the first consultation free?', 'Yes. The initial meeting to understand your requirements is free and without obligation.'],
  ['Do you handle only design, or execution too?', 'Both. The same team designs your home and then executes it on site, from civil and electrical work to carpentry, finishes and styling, through to handover.'],
  ['Which areas do you work in?', 'We work across Kolkata and nearby areas, including Salt Lake, New Town, Rajarhat, Howrah and Dumdum. Tell us your location and we will confirm.'],
  ['How long does a typical 3 BHK take?', 'It depends on scope. As a guide, our recent 3 BHK took about 90 days from start to handover. You get a dated schedule with the final BOQ before work begins.'],
];
pages['contact/index.html'] = layout({
  title: 'Book a Free Consultation | End2End Interior',
  desc: 'Tell us about your space. End2End Interior will call you within one working day to set up a free initial meeting in Kolkata.',
  active: '/contact/',
  body: `
<div class="wrap contact">
  <div class="stack g-32">
    <p class="crumbs small muted" data-reveal><a href="/">Home</a>${dot}Contact</p>
    <h1 class="display" data-reveal style="--i:1">Book a free<br>consultation.</h1>
    <p class="lead" data-reveal style="--i:2">Tell us a little about your space. We will call you within one working day to set up an initial meeting, at our studio or at your site.</p>
    <dl class="contact__info" data-reveal style="--i:3">
      <div><dt class="eyebrow">Studio</dt><dd><a href="https://www.google.com/maps/search/?api=1&query=22.6729965,88.3219452" target="_blank" rel="noopener">Kolkata, West Bengal</a></dd></div>
      <div><dt class="eyebrow">Call</dt><dd><a href="tel:+910000000000">+91 XXXXX XXXXX</a></dd></div>
      <div><dt class="eyebrow">Email</dt><dd><a class="break-anywhere" href="mailto:hello@end2endinterior.com">hello@end2endinterior.com</a></dd></div>
      <div><dt class="eyebrow">Hours</dt><dd>Monday to Sunday, 10am to 7pm</dd></div>
    </dl>
  </div>
  <form class="form-card" name="consultation" method="POST" action="/thank-you/" data-netlify="true" netlify-honeypot="company" data-endpoint="${FORM_ENDPOINT}" data-reveal style="--i:2">
    <input type="hidden" name="form-name" value="consultation">
    <p class="sr-only"><label>Leave this empty <input name="company" tabindex="-1" autocomplete="off"></label></p>
    <h2 class="h2">Your project</h2>
    <div class="form-row">
      ${field('name', 'Full name *', 'text', 'Your name', { required: true, attrs: ' autocomplete="name" minlength="2"', err: 'Please enter your name.' })}
      ${field('mobile', 'Mobile number *', 'tel', '+91', { required: true, attrs: ' autocomplete="tel" inputmode="tel" pattern="^(\\+?91[\\s-]?)?[6-9]\\d{4}[\\s-]?\\d{5}$"', err: 'Please enter a valid 10-digit mobile number.' })}
    </div>
    <div class="form-row">
      ${field('email', 'Email address (optional)', 'email', 'you@email.com', { attrs: ' autocomplete="email"', err: 'That email does not look right.' })}
      ${field('location', 'Location (optional)', 'text', 'Area, Kolkata', { attrs: ' autocomplete="address-level2"' })}
    </div>
    <div class="form-row">
      <div class="field"><label for="budget">Budget range (optional)</label>
        <select id="budget" name="budget"><option value="" selected>Select budget range</option><option>Under ₹5 lakh</option><option>₹5 to 10 lakh</option><option>₹10 to 20 lakh</option><option>₹20 to 35 lakh</option><option>Above ₹35 lakh</option><option>Not decided yet</option><option>Not applicable</option></select></div>
      ${field('area', 'Carpet area (optional)', 'text', 'Approx. sq ft', { attrs: ' inputmode="numeric"' })}
    </div>
    <div class="form-foot"><p class="small">* Required. We reply within one working day.</p><button class="btn" type="submit">Request a Consultation</button></div>
    <p class="form-msg" role="alert"></p>
  </form>
</div>
<section class="section--sm bg-white next-steps"><div class="wrap">
  <div class="stack g-20" style="max-width:800px;margin-bottom:70px" data-reveal>${eyebrow('What happens next')}<h2 class="h1">Three steps to your proposal.</h2></div>
  <div class="grid-3">${[['01', 'We call you', 'Within one working day, to understand the basics and set a meeting time.'], ['02', 'We meet', 'At our studio or your site, to discuss requirements, style and budget.'], ['03', 'You get a proposal', 'A written scope with estimated charges, before you commit to anything.']].map(([n, t, d], i) => `<div class="card" data-reveal style="--i:${i}">${eyebrow(n)}<h3 class="h2">${t}</h3><p class="body">${d}</p></div>`).join('')}</div>
</div></section>
<section class="section--sm"><div class="wrap faq">
  <div class="stack g-20" data-reveal>${eyebrow('FAQ')}<h2 class="h1">Before you book.</h2></div>
  <div data-reveal>${FAQS.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary><span class="h3">${q}</span><span class="pm" aria-hidden="true"></span></summary><div class="ans"><p class="body">${a}</p></div></details>`).join('')}</div>
</div></section>
<div class="map"><iframe title="End2End Interior studio location" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=22.6729965,88.3219452&z=16&output=embed"></iframe><a class="btn btn--light map__btn" href="https://www.google.com/maps/search/?api=1&query=22.6729965,88.3219452" target="_blank" rel="noopener">Get directions</a></div>`,
});

pages['thank-you/index.html'] = layout({
  title: 'Thank you | End2End Interior',
  desc: 'We have your brief. One of our engineers will call you within one working day.',
  active: '',
  extraHead: '<meta name="robots" content="noindex">',
  body: `
<section class="thanks"><div class="wrap"><div class="stack g-32">
  <span class="check" data-reveal>${I.bigcheck}</span>
  <div data-reveal style="--i:1">${eyebrow('Request received')}</div>
  <h1 class="display text-balance" data-reveal style="--i:2">Thank you. We have your brief.</h1>
  <p class="lead" data-reveal style="--i:3">One of our engineers will call you within one working day to set up your initial meeting, at our studio or at your site.</p>
  <div class="hero__actions" style="justify-content:center;--i:4" data-reveal><a class="btn" href="/">Back to Home</a><a class="btn btn--outline" href="/projects/">See our projects</a></div>
</div></div></section>`,
});

pages['404.html'] = layout({
  title: 'Page not found | End2End Interior', desc: 'This page does not exist.', active: '', extraHead: '<meta name="robots" content="noindex">',
  body: `<section class="thanks"><div class="wrap"><div class="stack g-32">${eyebrow('404')}<h1 class="display">This room is not on the plan.</h1><p class="lead">The page you are looking for has moved or does not exist.</p><a class="btn" href="/">Back to Home</a></div></div></section>`,
});

/* ---------- write ---------- */
const copyDir = (src, dst) => {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), d = path.join(dst, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d); else if (f !== 'manifest.json') fs.copyFileSync(s, d);
  }
};
fs.rmSync(OUT, { recursive: true, force: true });
copyDir(path.join(ROOT, 'static'), OUT);
for (const [file, html] of Object.entries(pages)) {
  const p = path.join(OUT, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}
const urls = Object.keys(pages).filter((f) => !/404|thank-you/.test(f)).map((f) => `${SITE}/${f.replace(/index\.html$/, '')}`);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

// Report every image hash referenced, so missing files are obvious.
const all = Object.values(pages).join('');
const refs = [...new Set([...all.matchAll(/\/assets\/img\/([a-z0-9]+)\.(jpg|webp|png)/g)].map((m) => m[1]))];
const missing = refs.filter((h) => !['logo','favicon'].includes(h) && !fs.existsSync(path.join(OUT, imgSrc(h))));
fs.writeFileSync(path.join(ROOT, 'image-refs.json'), JSON.stringify(refs, null, 1));
console.log(`Built ${Object.keys(pages).length} pages. Images referenced: ${refs.length}. Missing: ${missing.length}${missing.length ? ' → ' + missing.join(', ') : ''}`);
