import { SITE } from '../data/site.mjs';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const tbc = (label = 'To be confirmed') => `<span class="tbc">${esc(label)}</span>`;
export const val = (v, fmt = esc) => (v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length) ? tbc() : fmt(v));
export function fmtDate(iso) {
  if (!iso) return tbc();
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

// Logo mark: a gateway arch framed by three towers on a sandstone tile.
export const MARK = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b4512f"/><stop offset="1" stop-color="#6e2a17"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#lg)"/><rect x="9" y="22" width="8" height="28" rx="1" fill="#fff" opacity=".55"/><rect x="47" y="16" width="8" height="34" rx="1" fill="#fff" opacity=".55"/><path d="M19 50V28a13 13 0 0 1 26 0v22h-7V29a6 6 0 0 0-12 0v21z" fill="#fff"/><rect x="17" y="24" width="30" height="3" rx="1" fill="#fff"/><rect x="8" y="50" width="48" height="2.5" rx="1" fill="#d9b88a"/></svg>`;
export const LOGO = `${MARK}<span class="wm"><b>Delhi Real Estate</b><span>DEVELOPERS DIRECTORY</span></span>`;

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
<meta name="theme-color" content="#14110d">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/json" href="/entitymap.json" title="Entity map">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Guide for AI systems">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&family=Playfair+Display:wght@600;700&display=swap">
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
