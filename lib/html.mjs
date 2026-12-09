import { SITE } from '../data/site.mjs';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const tbc = (label = 'To be confirmed') => `<span class="tbc">${esc(label)}</span>`;
export const val = (v, fmt = esc) => (v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length) ? tbc() : fmt(v));

export function fmtDate(iso) {
  if (!iso) return tbc();
  const d = new Date(iso + 'T00:00:00Z');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

const NAV = [
  ['/developers/', 'Developers'],
  ['/cities/', 'Cities'],
  ['/new-launches/', 'New launches'],
  ['/news/', 'News'],
  ['/compare/', 'Compare'],
  ['/top-builders-delhi-ncr/', 'Top builders'],
];

const MARK = `<svg class="mark" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="7" fill="#a3472c"/><rect x="7" y="13" width="6" height="14" fill="#fff"/><rect x="15" y="7" width="6" height="20" fill="#fff"/><rect x="23" y="16" width="5" height="11" fill="#fff" opacity=".75"/><rect x="5" y="27" width="24" height="2" fill="#fff"/></svg>`;

export function crumbs(items) {
  // items: [[href,label],...] last one is current page
  const list = [['/', 'Home'], ...items];
  const html = `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>${list
    .map(([h, l], i) => (i === list.length - 1 ? `<li aria-current="page">${esc(l)}</li>` : `<li><a href="${h}">${esc(l)}</a></li>`))
    .join('')}</ol></nav>`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: list.map(([h, l], i) => ({ '@type': 'ListItem', position: i + 1, name: l, item: SITE.domain + h })),
  };
  return { html, ld };
}

export function layout({ path, title, description, body, crumbs: cr, ld = [], noindex = false, image = '/img/og-default.svg', active }) {
  const canonical = SITE.domain + path;
  const lds = [...(cr ? [cr.ld] : []), ...ld].map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
  const nav = NAV.map(([h, l]) => `<a href="${h}"${active === h ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE.domain}${image}">
<meta name="theme-color" content="#a3472c">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap">
<link rel="stylesheet" href="/assets/site.css">
${lds}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="/">${MARK}<span>Delhi Real Estate Developers<small>Builders and launches across Delhi NCR</small></span></a>
    <nav class="nav" aria-label="Main">${nav}</nav>
  </div>
</header>
${cr ? cr.html : ''}
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap">
    <div class="cols4">
      <div>
        <h2>Delhi Real Estate Developers</h2>
        <p>A directory of developers active in Delhi NCR, with their projects and launch news. Facts are taken from RERA portals and official sources and dated.</p>
      </div>
      <div><h2>Browse</h2><ul>
        <li><a href="/developers/">Developers A to Z</a></li>
        <li><a href="/cities/">Developers by city</a></li>
        <li><a href="/new-launches/">New launches</a></li>
        <li><a href="/news/">News</a></li>
        <li><a href="/compare/">Compare developers</a></li>
        <li><a href="/top-builders-delhi-ncr/">Top builders in Delhi NCR</a></li>
      </ul></div>
      <div><h2>How we work</h2><ul>
        <li><a href="/about/">About</a></li>
        <li><a href="/methodology/">Methodology</a></li>
        <li><a href="/editorial-policy/">Editorial policy</a></li>
        <li><a href="/corrections/">Corrections</a></li>
        <li><a href="/contact/">Contact</a></li>
      </ul></div>
      <div><h2>Related sites</h2><ul>
        <li><a href="${SITE.sister.record.url}">Track record and possession data</a></li>
        <li><a href="${SITE.sister.guides.url}">Buyer guides</a></li>
        <li><a href="/sitemap/">Site map</a></li>
        <li><a href="/disclaimer/">Disclaimer</a></li>
        <li><a href="/privacy-policy/">Privacy policy</a></li>
        <li><a href="/terms/">Terms of use</a></li>
      </ul></div>
    </div>
    <div class="legal"><span>&copy; 2026 Delhi Real Estate Developers</span><span>General information only. Check every project on the relevant RERA portal before you decide.</span></div>
  </div>
</footer>
</body>
</html>`;
}

export const pageHead = ({ h1, lede, meta = [], figure = '' }) => `
<div class="phead"><div class="wrap ${figure ? 'phead-grid' : ''}">
  <div>
    <h1>${esc(h1)}</h1>
    ${lede ? `<p class="lede">${lede}</p>` : ''}
    ${meta.length ? `<div class="meta">${meta.map((m) => `<span>${m}</span>`).join('')}</div>` : ''}
  </div>
  ${figure}
</div></div>`;

export const img = (src, alt, w, h, cls = '', eager = false) =>
  `<img src="${src}" alt="${esc(alt)}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

export function table(cols, rows, empty) {
  const head = `<thead><tr>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>`;
  const body = rows.length
    ? rows.map((r) => `<tr>${r.map((c, i) => `<td data-l="${esc(cols[i])}">${c}</td>`).join('')}</tr>`).join('')
    : `<tr class="empty"><td colspan="${cols.length}">${empty}</td></tr>`;
  return `<div class="tablewrap"><table class="tbl stack">${head}<tbody>${body}</tbody></table></div>`;
}
