import { SITE } from '../data/site.mjs';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const ESC_RE = /[&<>"']/;
export const esc = (v) => { const s = String(v ?? ''); return ESC_RE.test(s) ? s.replace(/[&<>"']/g, (c) => ESC[c]) : s; };
export const tbc = (label = 'To be confirmed') => `<span class="tbc">${esc(label)}</span>`;
export const val = (v, fmt = esc) => (v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length) ? tbc() : fmt(v));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Formats 2026-12-09 as "9 Dec 2026" without Intl, which is slow in Workers.
export function fmtDate(iso) {
  if (!iso) return tbc();
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

// Logo mark: a Mughal jharokha arch drawn in fine line, an inner gold arch, and three towers rising
// inside the doorway. Heritage gateway plus modern skyline, in Midnight Wine and brass.
export const MARK = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M13 57V31C13 21.5 21 15 27.6 11.6C29.8 10.4 31.3 8.8 32 6.2C32.7 8.8 34.2 10.4 36.4 11.6C43 15 51 21.5 51 31V57" stroke="#421d24" stroke-width="3"/><path d="M20.5 57V34.5C20.5 28.4 25.4 24.2 32 20.6C38.6 24.2 43.5 28.4 43.5 34.5V57" stroke="#a8834e" stroke-width="1.8"/><path d="M8 57.5H56" stroke="#421d24" stroke-width="3"/></g><path d="M25.6 57V41.5h4.2V57zM30.9 57V31.5l2.1-2.4 2.1 2.4V57zM36.2 57V37h4.2v20z" fill="#421d24"/><circle cx="32" cy="3.2" r="1.7" fill="#a8834e"/></svg>`;
// Favicon and app icon: the same mark reversed out of a wine tile, for small sizes.
export const MARK_TILE = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="14" fill="#421d24"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M15 54V33C15 25 21.5 19.6 27.4 16.4C29.6 15.2 31.2 13.6 32 11C32.8 13.6 34.4 15.2 36.6 16.4C42.5 19.6 49 25 49 33V54" stroke="#f2f0eb" stroke-width="3.2"/><path d="M11 54.5H53" stroke="#f2f0eb" stroke-width="3.2"/></g><path d="M24.5 54V40h4.6v14zM30 54V30.5l2-2.3 2 2.3V54zM35.4 54V35.5H40V54z" fill="#d9b77e"/><circle cx="32" cy="7.4" r="1.9" fill="#d9b77e"/></svg>`;
export const LOGO = `${MARK}<span class="wm"><b>Delhi Real Estate</b><span>Developers Directory</span></span>`;

const NAV = [
  ['/developers/', 'Developers'],
  ['/projects/', 'Projects'],
  ['/cities/', 'Cities'],
  ['/new-launches/', 'New launches'],
  ['/top-builders-delhi-ncr/', 'Top builders'],
  ['/blog/', 'Blog'],
  ['/news/', 'News'],
  ['/rera/', 'RERA'],
];

export function crumbs(items) {
  const list = [['/', 'Home'], ...items];
  const html = `<nav class="crumbs" aria-label="Breadcrumb"><ol>${list
    .map(([h, l], i) => (i === list.length - 1 ? `<li aria-current="page">${esc(l)}</li>` : `<li><a href="${h}">${esc(l)}</a></li>`))
    .join('')}</ol></nav>`;
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: list.map(([h, l], i) => ({ '@type': 'ListItem', position: i + 1, name: l, item: SITE.domain + h })) };
  return { html, ld };
}

export const ORG_LD = { '@type': 'Organization', '@id': SITE.domain + '/#org', name: SITE.name, url: SITE.domain + '/', logo: SITE.domain + '/logo.svg' };

export function layout({ path, title, description, body, crumbs: cr, ld = [], noindex = false, image = '/img/og-default.jpg', active, feature = '', type = 'website', inHero = false }) {
  const canonical = SITE.domain + path;
  const all = [...(cr ? [cr.ld] : []), ...ld];
  const lds = all.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
  const nav = NAV.map(([h, l]) => `<a href="${h}"${active === h ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  const crumbHtml = cr && !inHero ? `<div class="wrap">${cr.html}</div>` : '';
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${/^https:/.test(image) ? esc(image) : SITE.domain + image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f2f0eb">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/json" href="/entitymap.json" title="Entity map">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Guide for AI systems">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..700&display=swap">
<link rel="stylesheet" href="/assets/site.css">
${lds}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="logo" href="/" aria-label="${esc(SITE.name)} home">${LOGO}</a>
  <nav class="nav" id="site-nav" aria-label="Main">${nav}<a class="nav-contact" href="/contact/">Contact us</a></nav>
  <a class="cta" href="/contact/">Contact</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu"><span></span><span></span><span></span></button>
</div></header>
<script>(function(){var h=document.querySelector('.top'),b=h&&h.querySelector('.menu-btn');if(!b)return;function set(o){h.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Open menu');document.documentElement.classList.toggle('menu-open',o)}b.addEventListener('click',function(){set(!h.classList.contains('open'))});document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});h.querySelectorAll('.nav a').forEach(function(a){a.addEventListener('click',function(){set(false)})});window.addEventListener('resize',function(){if(innerWidth>1120)set(false)})})();</script>
${crumbHtml}
<main id="main">
${body}
</main>
${feature}
<footer class="foot">
  <div class="wrap">
    <div class="foot-cta">
      <div><h2>Check any Delhi NCR project before you buy</h2><p>Every project on this site links to its RERA record. Verify the registration, promoter and completion date on the official portal.</p></div>
      <div class="foot-rera"><a href="https://rera.delhi.gov.in/" rel="noopener">RERA Delhi</a><a href="https://haryanarera.gov.in/" rel="noopener">HRERA Gurugram</a><a href="https://www.up-rera.in/" rel="noopener">UP RERA</a><a class="solid" href="/rera/">RERA guide</a></div>
    </div>
    <div class="foot-grid">
      <div class="about">
        <a class="logo" href="/">${LOGO}</a>
        <p>A directory of real estate developers in Delhi NCR: who they are, what they have registered with RERA and what they are launching. Facts come from RERA portals and official sources.</p>
        <a class="foot-btn" href="/contact/">Contact the editorial team</a>
      </div>
      <div><h2>Explore</h2><ul>
        <li><a href="/developers/">Developers A to Z</a></li>
        <li><a href="/projects/">Projects</a></li>
        <li><a href="/cities/">Developers by city</a></li>
        <li><a href="/new-launches/">New launches</a></li>
        <li><a href="/compare/">Compare developers</a></li>
      </ul></div>
      <div><h2>Top lists</h2><ul>
        <li><a href="/top-builders-delhi-ncr/">Top builders in Delhi NCR</a></li>
        <li><a href="/blog/top-10-builders-in-gurugram/">Top 10 in Gurugram</a></li>
        <li><a href="/blog/top-10-builders-in-noida/">Top 10 in Noida</a></li>
        <li><a href="/blog/top-10-builders-in-india/">Top 10 in India</a></li>
        <li><a href="/blog/gurugram-sector-guide/">Gurugram sector guide</a></li>
      </ul></div>
      <div><h2>Read</h2><ul>
        <li><a href="/news/">News</a></li>
        <li><a href="/news/real-estate-events-delhi-ncr/">Real estate events</a></li>
        <li><a href="/blog/">Blog</a></li>
        <li><a href="/rera/">RERA guide</a></li>
        <li><a href="/blog/delhi-ncr-cities-districts-list/">NCR cities list</a></li>
      </ul></div>
      <div><h2>Company</h2><ul>
        <li><a href="/about/">About us</a></li>
        <li><a href="/contact/">Contact us</a></li>
        <li><a href="/methodology/">Methodology</a></li>
        <li><a href="/editorial-policy/">Editorial policy</a></li>
        <li><a href="/corrections/">Corrections</a></li>
      </ul></div>
    </div>
    <div class="foot-cities"><span>Developers by city</span><nav aria-label="Cities"><a href="/cities/delhi/">Delhi</a><a href="/cities/gurugram/">Gurugram</a><a href="/cities/noida/">Noida</a><a href="/cities/greater-noida/">Greater Noida</a><a href="/cities/greater-noida-west/">Greater Noida West</a><a href="/cities/ghaziabad/">Ghaziabad</a><a href="/cities/faridabad/">Faridabad</a></nav></div>
    <div class="bar">
      <span>&copy; 2026 ${esc(SITE.name)}. General information only; verify every project on the relevant RERA portal.</span>
      <nav aria-label="Legal and site files"><a href="/privacy-policy/">Privacy</a><a href="/terms/">Terms</a><a href="/disclaimer/">Disclaimer</a><a href="/image-credits/">Image credits</a><a href="/sitemap/">Sitemap</a><a href="/ai-info/">AI info</a><a href="/llms.txt">llms.txt</a><a href="/entitymap/">Entity map</a></nav>
    </div>
  </div>
</footer>
</body>
</html>`;
}

export const pageHead = ({ h1, lede, meta = [], figure = '', eyebrow = '' }) => `
<div class="phead"><div class="wrap ${figure ? 'phead-grid' : ''}">
  <div>
    ${eyebrow ? `<div class="eyebrow">${esc(eyebrow)}</div>` : ''}
    <h1>${esc(h1)}</h1>
    ${lede ? `<p class="lede">${lede}</p>` : ''}
    ${(meta = meta.filter(Boolean)).length ? `<div class="meta">${meta.map((m) => `<span>${m}</span>`).join('')}</div>` : ''}
  </div>
  ${figure}
</div></div>`;

export const img = (src, alt, w, h, { cls = '', eager = false, srcset = '' } = {}) =>
  `<img src="${src}"${srcset ? ` srcset="${srcset}" sizes="(max-width: 800px) 100vw, 50vw"` : ''} alt="${esc(alt)}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

export function table(cols, rows, empty = '', stack = true) {
  const head = `<thead><tr>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>`;
  const body = rows.length
    ? rows.map((r) => `<tr>${r.map((c, i) => `<td data-l="${esc(cols[i])}">${c}</td>`).join('')}</tr>`).join('')
    : `<tr class="empty"><td colspan="${cols.length}">${empty}</td></tr>`;
  return `<div class="tablewrap"><table class="tbl${stack ? ' stack' : ''}">${head}<tbody>${body}</tbody></table></div>`;
}
