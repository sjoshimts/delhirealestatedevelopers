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

// Logo mark: an ivory Mughal arch on an onyx tile, with a three-tower skyline in the doorway
// and a sandstone finial. Reads at 16px as an arch, at larger sizes as a gateway onto a skyline.
export const MARK = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="16" fill="#171721"/><path d="M15 53V33C15 25 20.5 20.5 26.5 17C29.3 15.4 31 13.6 32 10.5C33 13.6 34.7 15.4 37.5 17C43.5 20.5 49 25 49 33V53Z" fill="#f4efe6"/><path d="M20.5 53V39h5.5v14zM29 53V28.5l3-3.5 3 3.5V53zM38 53V34.5h5.5V53z" fill="#171721"/><circle cx="32" cy="6.8" r="2.3" fill="#c4643f"/><rect x="11" y="53" width="42" height="2.4" rx="1.2" fill="#c4643f"/></svg>`;
export const LOGO = `${MARK}<span class="wm"><b>Delhi Real Estate</b><span>Developers</span></span>`;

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
<meta property="og:image" content="${SITE.domain}${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fbfaf7">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/json" href="/entitymap.json" title="Entity map">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Guide for AI systems">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..700&family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/assets/site.css">
${lds}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="util"><div class="wrap">
  <div class="rera"><span>Check RERA:</span><a href="https://rera.delhi.gov.in/">RERA Delhi</a><a href="https://haryanarera.gov.in/">HRERA</a><a href="https://www.up-rera.in/">UP RERA</a></div>
  <div class="upd">Data checked ${fmtDate(SITE.updated)}</div>
</div></div>
<header class="top"><div class="wrap">
  <a class="logo" href="/" aria-label="${esc(SITE.name)} home">${LOGO}</a>
  <nav class="nav" aria-label="Main">${nav}</nav>
  <a class="cta" href="/contact/">Contact</a>
</div></header>
${crumbHtml}
<main id="main">
${body}
</main>
${feature}
<footer class="foot">
  <div class="wrap">
    <div class="grid5">
      <div class="about">
        <a class="logo" href="/">${LOGO}</a>
        <p>A directory of real estate developers in Delhi NCR: who they are, what they have registered with RERA and what they are launching. Facts are taken from RERA portals and official sources, and dated.</p>
      </div>
      <div><h2>Explore</h2><ul>
        <li><a href="/developers/">Developers A to Z</a></li>
        <li><a href="/projects/">Projects</a></li>
        <li><a href="/cities/">Developers by city</a></li>
        <li><a href="/new-launches/">New launches</a></li>
        <li><a href="/top-builders-delhi-ncr/">Top builders in Delhi NCR</a></li>
        <li><a href="/compare/">Compare developers</a></li>
      </ul></div>
      <div><h2>Read</h2><ul>
        <li><a href="/blog/">Blog</a></li>
        <li><a href="/news/">News</a></li>
        <li><a href="/rera/">RERA guide</a></li>
        <li><a href="/blog/delhi-ncr-cities-districts-list/">NCR cities list</a></li>
        <li><a href="/blog/author/editorial-desk/">Editorial Desk</a></li>
      </ul></div>
      <div><h2>Company</h2><ul>
        <li><a href="/about/">About us</a></li>
        <li><a href="/contact/">Contact us</a></li>
        <li><a href="/methodology/">Methodology</a></li>
        <li><a href="/editorial-policy/">Editorial policy</a></li>
        <li><a href="/corrections/">Corrections</a></li>
      </ul></div>
      <div><h2>Site</h2><ul>
        <li><a href="/privacy-policy/">Privacy policy</a></li>
        <li><a href="/terms/">Terms and conditions</a></li>
        <li><a href="/disclaimer/">Disclaimer</a></li>
        <li><a href="/sitemap/">HTML sitemap</a></li>
        <li><a href="/sitemap.xml">XML sitemap</a></li>
        <li><a href="/ai-info/">AI info</a></li>
        <li><a href="/llms.txt">llms.txt</a></li>
        <li><a href="/entitymap/">Entity map</a></li>
      </ul></div>
    </div>
    <div class="bar"><span>&copy; 2026 ${esc(SITE.name)}. All rights reserved.</span><span>General information only. Verify every project on the relevant RERA portal before you decide.</span></div>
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
    ${meta.length ? `<div class="meta">${meta.map((m) => `<span>${m}</span>`).join('')}</div>` : ''}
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
