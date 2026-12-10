// Static build for delhirealestatedevelopers.in
//   node build.mjs            -> dist/    (production, for Cloudflare Workers static assets)
//   node build.mjs --preview  -> preview/ (relative links, opens from any folder)
import { SITE, RERA } from './data/site.mjs';
import { CITIES } from './data/cities.mjs';
import { DEVELOPERS as BASE_DEVELOPERS } from './data/developers.mjs';
import { POSTS as DEFAULT_POSTS, AUTHORS as DEFAULT_AUTHORS } from './data/blog.mjs';
import { PHOTOS } from './photo-index.mjs';
import { NEWS as CODE_NEWS, EVENTS } from './data/news.mjs';
import { DETAILS } from './data/project-details.mjs';
import { layout, crumbs, pageHead, img, table, esc, tbc, val, fmtDate, MARK, MARK_TILE, ORG_LD } from './lib/html.mjs';
import { citySVG, monogramSVG, tileSVG } from './lib/art.mjs';

// Pure site generator. Returns every page and text file in memory, so it runs at
// request time in the Worker (EmDash supplies blog posts and news) and in Node for previews.
// Illustrations do not depend on CMS content, so they are drawn once per isolate.
let artCache = null;
const tileCache = new Map();
const ART = () => artCache || (artCache = [...CITIES.map((c) => [`img/cities/${c.slug}.svg`, citySVG(c)]), ...BASE_DEVELOPERS.map((d) => [`img/developers/${d.slug}.svg`, monogramSVG(d)])]);

// Versioned news: items kept on developer records plus data/news.mjs, newest first, one per slug.
export function defaultNews(developers = BASE_DEVELOPERS) {
  const seen = new Set(), out = [];
  for (const n of [...CODE_NEWS, ...developers.flatMap((d) => (d._news || d.news || []).map((x) => ({ developer: d.slug, kind: 'Launch', ...x })))]) if (!seen.has(n.slug)) { seen.add(n.slug); out.push(n); }
  return out;
}

export function buildSite({ posts = DEFAULT_POSTS, authors = DEFAULT_AUTHORS, news = null, developers = BASE_DEVELOPERS, preview = false } = {}) {
const POSTS = posts, AUTHORS = authors, PREVIEW = preview, DEVELOPERS = developers;
const files = new Map();
for (const d of DEVELOPERS) if (!d._news) d._news = d.news;
// News: CMS items when supplied (content.mjs adds code items the CMS lacks), else the versioned items.
const NEWS_IN = news || defaultNews(DEVELOPERS);
for (const d of DEVELOPERS) d.news = NEWS_IN.filter((n) => n.developer === d.slug).sort((a, b) => b.date.localeCompare(a.date));
// Unit types, amenities and published prices from data/project-details.mjs. A price set in the admin wins.
for (const d of DEVELOPERS) for (const p of d.projects) { const x = DETAILS[p.slug]; if (!x) continue;
  if (!p.price && x.price) p.price = x.price; p.units = x.units || p.units; p.amenities = x.amenities || p.amenities; p.keyFacts = x.key || p.keyFacts; p.status = x.status || p.status; }
const priceText = (p) => p.price ? p.price.text : p.type === 'Residential' ? 'Price on request' : 'Leasing on request';
const pages = [];
const write = (rel, content) => files.set('/' + rel, content);
// FAQ blocks: visible questions and answers built only from data on the page, plus matching FAQPage schema.
const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const faqHtml = (items, title) => `<section class="band alt faq" aria-labelledby="faq-h"><div class="wrap narrow"><div class="eyebrow">Questions</div><h2 id="faq-h">${title}</h2>${items.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><div>${a}</div></details>`).join('')}</div></section>`;
const page = (path, opts) => {
  const o = { ...opts };
  if (o.faq && o.faq.length) {
    o.body = o.body + faqHtml(o.faq, o.faqTitle || 'Frequently asked questions');
    o.ld = [...(o.ld || []), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: o.faq.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) }];
  }
  pages.push({ path, index: !o.noindex, image: o.image, html: layout({ path, ...o }) });
};

// ---------- data helpers ----------
const U = SITE.updated;
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'Googlebot', 'Applebot', 'DuckAssistBot', 'Amazonbot', 'meta-externalagent', 'CCBot', 'MistralAI-User', 'cohere-ai'];
const D = SITE.domain;
const cityBy = Object.fromEntries(CITIES.map((c) => [c.slug, c]));
const featured = DEVELOPERS.find((d) => d.featured);
const others = DEVELOPERS.filter((d) => !d.featured).sort((a, b) => a.name.localeCompare(b.name));
const devsOrdered = [featured, ...others];
const devsAZ = [...DEVELOPERS].sort((a, b) => a.name.localeCompare(b.name));
const allProjects = DEVELOPERS.flatMap((d) => d.projects.map((p) => ({ ...p, dev: d })));
const devBySlug = Object.fromEntries(DEVELOPERS.map((d) => [d.slug, d]));
const allNews = NEWS_IN.map((n) => ({ ...n, dev: devBySlug[n.developer] || null })).sort((a, b) => b.date.localeCompare(a.date));
// Date used to order "latest" lists: launch date, else RERA registration date, else the year in the RERA number.
const pdate = (p) => p.launchDate || p.registered || (/\/(20\d\d)\//.exec(p.rera || '') || [])[1] || '';
const latestIn = (city, n = 6) => allProjects.filter((p) => p.city === city).sort((a, b) => pdate(b).localeCompare(pdate(a))).slice(0, n);
const launches = allProjects.filter((p) => p.launchDate).sort((a, b) => b.launchDate.localeCompare(a.launchDate));
const devsInCity = (slug) => devsOrdered.filter((d) => d.cities.includes(slug));
const hasData = (d) => d.projects.length > 0;
const projUrl = (p) => `/developers/${p.dev.slug}/${p.slug}/`;
const updatedMeta = '';
const record = `<a href="${SITE.sister.record.url}">${SITE.sister.record.name}</a>`;
const reraLink = (k) => `<a href="${RERA[k].url}">${esc(RERA[k].short)}</a>`;
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '');
// SEO titles and descriptions built from page facts. Titles aim for 60 characters, descriptions for 155.
const fit = (opts, max = 60) => opts.find((t) => t && t.length <= max) || opts[opts.length - 1];
const clip = (parts, max = 158) => parts.filter(Boolean).reduce((t, x) => { for (const o of [].concat(x)) { const n = t ? t + ' ' + o : o; if (n.length <= max) return n; } return t; }, '');
const secShort = (p) => (/Sector[s]?\s?[\dA-Z]+(?:[-\/]\d+[A-Z]?)?/.exec(p.sector || '') || [''])[0];
const projSeoTitle = (p, d, c) => p.seoTitle || fit([
  `${p.name} ${secShort(p)} ${c.name} by ${d.name}`.replace(/\s+/g, ' '),
  `${p.name} ${secShort(p)} ${c.name} | ${d.name}`.replace(/\s+/g, ' '),
  `${p.name}, ${c.name} | ${d.name}`, `${p.name}, ${c.name}`]);
const projSeoDesc = (p, d, c) => p.seoDescription || clip([`${p.name} by ${d.name} in ${p.sector ? (secShort(p) || p.sector) + ', ' : ''}${c.name}.`, p.config && `${p.config}.`, p.rera && `${RERA[p.reraBody].short} ${p.rera}.`, p.price && `${p.price.text}, as listed.`, p.launchDate && `Launched ${fmtDate(p.launchDate)}.`, p.rera ? ['Location, facts and how to check it on RERA.', 'Location, facts and RERA check.'] : ['Location and project facts.']]);
const devSeoTitle = (d) => d.seoTitle || fit([
  `${d.name} Projects in Delhi NCR: RERA List and Profile`, `${d.name} Projects in Delhi NCR | RERA and Profile`, `${d.name} Projects in Delhi NCR`, d.name]);
const devSeoDesc = (d) => d.seoDescription || clip([`${d.name}${d.founded ? ', established ' + d.founded : ''}${d.hq ? ', based in ' + d.hq.split(',').slice(-2).join(',').trim() : ''}.`, d.projects.length && `${d.projects.length} Delhi NCR project${d.projects.length === 1 ? '' : 's'} on file in ${[...new Set(d.projects.map((p) => cityBy[p.city].name))].join(', ')}, with RERA details.`, !d.projects.length && 'Delhi NCR projects are being checked against RERA records.', 'Profile with ' + [d.officialSite && 'official website', d.profile?.leadership && 'leadership', 'sources'].filter(Boolean).join(', ').replace(/, ([^,]+)$/, ' and $1') + '.']);

// Photos come from the developer's official website and are credited on every use.
const COVER = { 'estate-105': 1, 'estate-128': 1, 'estate-360': 1, 'estate-361': 2, 'max-district': 1, 'max-house': 2, 'max-one': 1, 'max-square': 1, 'max-square-two': 1, 'max-towers': 2, 'the-bungalows': 1, 'the-terraces': 2 };
const hasPhoto = (slug) => PHOTOS.has(slug);
const photo = (slug, n = COVER[slug] || 1, sm = false) => `/assets/photos/${slug}-${n}${sm ? '-sm' : ''}.webp`;
const photoImg = (slug, alt, { n = COVER[slug] || 1, eager = false, cls = '' } = {}) =>
  img(photo(slug, n), alt, 1600, 900, { eager, cls, srcset: `${photo(slug, n, true)} 800w, ${photo(slug, n)} 1600w` });
const credit = (d) => `Image: ${esc(d.name)}`;
// No official photo: a branded tile with the project and developer names, never a repeated city photo.
const tileUrl = (p) => { const u = `/img/tiles/${p.dev.slug}--${p.slug}.svg`; if (!files.has(u)) { const place = `${p.sector ? p.sector.split(',')[0] + ', ' : ''}${cityBy[p.city].name}`, key = `${u}|${p.name}|${p.dev.name}|${place}`;
  if (!tileCache.has(key)) tileCache.set(key, tileSVG({ project: p.name, developer: p.dev.name, place, seed: p.dev.slug })); write(u.slice(1), tileCache.get(key)); } return u; };
const projImg = (p, eager = false) => p.imageUrl ? img(p.imageUrl, p.imageAlt || `${p.name}, ${cityBy[p.city].name}`, 1600, 900, { eager }) : hasPhoto(p.slug) ? photoImg(p.slug, `${p.name}, ${p.sector ? p.sector + ', ' : ''}${cityBy[p.city].name}`, { eager }) : img(tileUrl(p), `${p.name} by ${p.dev.name}, ${cityBy[p.city].name}`, 1600, 900, { eager });
const abs = (u) => (/^https?:/.test(u) ? u : D + u);
const logoImg = (d, eager = false) => d.logo ? img(d.logo.src, `${d.name} logo`, d.logo.w, d.logo.h, { eager }) : img(`/img/developers/${d.slug}.svg`, `${d.name} monogram`, 240, 240, { eager });
const devStrip = (html) => {
  const seen = new Set(); for (const m of html.matchAll(/href="\/developers\/([a-z0-9-]+)\/"/g)) seen.add(m[1]);
  const list = devsOrdered.filter((d) => seen.has(d.slug) && d.logo);
  return list.length ? `<section class="devstrip" aria-labelledby="ds-h"><h2 id="ds-h">Developers in this article</h2><div class="dslist">${list.map((d) => `<a href="/developers/${d.slug}/" title="${esc(d.name)}"><span class="lg">${logoImg(d)}</span><span class="nm">${esc(d.name)}</span></a>`).join('')}</div></section>` : '';
};
const devImg = (d) => `<span class="lg${d.logo ? '' : ' mono'}">${logoImg(d)}</span>`;
const maxProj = (slug) => featured.projects.find((p) => p.slug === slug);
// A page-head photo of a featured project, with its credit shown in the caption.
const fig = (slug, n = 1) => { const p = maxProj(slug); const where = `${p.sector ? p.sector + ', ' : ''}${cityBy[p.city].name}`;
  return `<figure class="ph-fig">${photoImg(slug, `${p.name}, ${where}`, { n, eager: true })}<figcaption>${esc(p.name)}, ${esc(cityBy[p.city].name)}. ${credit(featured)}</figcaption></figure>`; };
// Very wide wordmarks read poorly in small boxes, so strips and walls skip them.
const withLogo = () => devsOrdered.filter((d) => d.logo && d.logo.w / d.logo.h < 8);
const LOGOWALL = () => `<figure class="lwall" aria-label="Developer logos">${withLogo().slice(0, 9).map((d) => `<a href="/developers/${d.slug}/">${logoImg(d, true)}</a>`).join('')}</figure>`;
const CITY_PHOTO = { gurugram: ['estate-361', 2], noida: ['estate-105', 1], delhi: ['max-house', 2] };
const cityCredit = (c) => `Photo: ${esc(c.photo.author)}, <a href="${c.photo.licenseUrl}" rel="license noopener">${esc(c.photo.license)}</a>, via <a href="${esc(c.photo.page)}" rel="noopener">Wikimedia Commons</a>`;
const cityPhotoImg = (c, eager = false) => img(c.photo.src, c.photo.alt, 1600, 900, { eager, srcset: `${c.photo.sm} 800w, ${c.photo.src} 1600w` });
const cityTile = (c) => { const u = `/img/tiles/city--${c.slug}.svg`; if (!files.has(u)) write(u.slice(1), tileSVG({ project: c.name, developer: 'Delhi NCR city guide', place: `${RERA[c.rera].short} · ${(c.district || '').split(',')[0]}`, seed: c.slug })); return u; };
const cityFig = (c) => CITY_PHOTO[c.slug] ? fig(...CITY_PHOTO[c.slug]) : c.photo ? `<figure class="ph-fig">${cityPhotoImg(c, true)}<figcaption>${esc(c.photo.caption || c.name)}</figcaption></figure>` : `<figure class="ph-fig">${img(cityTile(c), `${c.name} real estate guide`, 1600, 900, { eager: true })}</figure>`;
const cityThumb = (c) => CITY_PHOTO[c.slug] ? photoImg(CITY_PHOTO[c.slug][0], `${(allProjects.find((p) => p.slug === CITY_PHOTO[c.slug][0]) || { name: c.name }).name}, ${c.name}`, { n: CITY_PHOTO[c.slug][1] }) : c.photo ? cityPhotoImg(c) : img(cityTile(c), `${c.name} real estate guide`, 1600, 900);
const isRera = (u) => /haryanarera\.gov\.in|up-rera\.in|rera\.delhi/.test(u || '');
const reraOf = (p) => (p.rera ? `<code>${esc(p.rera)}</code>` : '<span class="muted">Not listed</span>');
const reraCheck = (p) => (p.rera ? `<a href="${esc(p.reraUrl || RERA[p.reraBody].url)}">Check on ${esc(RERA[p.reraBody].short)}</a>` : '');

// ---------- static assets ----------
for (const [k, v] of ART()) write(k, v);
// Developers added in the admin get a monogram drawn on the fly.
for (const d of DEVELOPERS) if (!files.has(`/img/developers/${d.slug}.svg`)) write(`img/developers/${d.slug}.svg`, monogramSVG(d));
write('favicon.svg', MARK_TILE.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
write('logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 64" width="340" height="64">${MARK.replace(/<svg[^>]*>/, '<g>').replace('</svg>', '</g>')}<text x="74" y="32" font-family="Inter, Arial, sans-serif" font-weight="600" font-size="24" letter-spacing="-0.6" fill="#292827">Delhi Real Estate</text><rect x="75" y="43" width="14" height="1.6" fill="#a8834e"/><text x="96" y="48" font-family="Inter, Arial, sans-serif" font-weight="500" font-size="10" letter-spacing="2.6" fill="#666666">DEVELOPERS DIRECTORY</text></svg>`);

// ---------- shared blocks ----------
const hl = (p) => (p.extra || []).filter(([k]) => /Green|Homes|Unit sizes|Space|Floor plate|Site|Campus|Amenities/.test(k)).slice(0, 2);
const pcard = (p) => `<article class="pcard" data-city="${p.city}" data-type="${p.type === 'Residential' ? 'residential' : 'commercial'}" data-q="${esc((p.name + ' ' + p.dev.name + ' ' + (p.sector || '') + ' ' + cityBy[p.city].name).toLowerCase())}"><div class="ph">${projImg(p)}<span class="badge">${p.rera ? esc(RERA[p.reraBody].short) + ' registered' : 'Office campus'}</span><span class="badge dark">${esc(p.type)}</span></div>
<div class="bd"><span class="by">${p.dev.logo ? `<img class="mini" src="${p.dev.logo.src}" alt="" width="${p.dev.logo.w}" height="${p.dev.logo.h}" loading="lazy">` : ''}${esc(p.dev.name)}</span><h3><a href="${projUrl(p)}">${esc(p.name)}</a></h3><span class="loc">${esc(p.sector ? p.sector + ', ' : '')}${esc(cityBy[p.city].name)}</span>
<p class="cfg">${esc(p.units ? p.units.slice(0, 4).join(' · ') : p.config || '')}</p>${hl(p).length ? `<ul class="hl">${hl(p).map(([k, v]) => `<li><span>${esc(k)}</span>${esc(v)}</li>`).join('')}</ul>` : ''}
<div class="meta"><b class="pr${p.price ? '' : ' req'}">${esc(priceText(p))}</b>${p.rera ? `<span>RERA <code>${esc(p.rera)}</code></span>` : '<span>Leasing by the developer</span>'}</div></div></article>`;
const SBAR = (q = {}) => `<form class="sbar" action="/projects/" method="get" role="search" aria-label="Search projects">
  <label><span>City</span><select name="city"><option value="">All Delhi NCR</option>${CITIES.map((c) => `<option value="${c.slug}"${q.city === c.slug ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
  <label><span>Type</span><select name="type"><option value="">All types</option><option value="residential">Residential</option><option value="commercial">Office and commercial</option></select></label>
  <label class="grow"><span>Project, developer or sector</span><input type="search" name="q" placeholder="e.g. Estate 361, Sector 105, Dwarka Expressway"></label>
  <button type="submit">Search</button></form>`;
const FILTER_JS = `<script>(()=>{const f=document.querySelector('.sbar');if(!f)return;const P=new URLSearchParams(location.search);['city','type','q'].forEach(k=>{if(P.get(k))f.elements[k].value=P.get(k)});const cards=[...document.querySelectorAll('.pcard[data-city]')],out=document.getElementById('sres');
const run=e=>{e&&e.preventDefault();const c=f.elements.city.value,t=f.elements.type.value,q=f.elements.q.value.trim().toLowerCase();let n=0;cards.forEach(x=>{const ok=(!c||x.dataset.city===c)&&(!t||x.dataset.type===t)&&(!q||x.dataset.q.includes(q));x.hidden=!ok;if(ok)n++});document.querySelectorAll('[data-sec]').forEach(s=>s.hidden=![...s.querySelectorAll('.pcard')].some(x=>!x.hidden));if(out)out.textContent=n+' of '+cards.length+' projects shown';if(e)history.replaceState(null,'','?'+new URLSearchParams(new FormData(f)))};f.addEventListener('submit',run);f.addEventListener('change',run);run()})();</script>`;
const dtile = (d) => `<div class="dtile${d.featured ? ' feat' : ''}">${devImg(d)}<div class="tx"><h3><a href="/developers/${d.slug}/">${esc(d.name)}</a></h3><p>${d.featured ? '<span class="star">Featured</span> · ' : ''}${hasData(d) ? `${d.projects.length} NCR project${d.projects.length === 1 ? '' : 's'}` : d.officialSite ? esc(host(d.officialSite)) : 'Profile in verification'}</p></div></div>`;
const ctile = (c) => { const pc = allProjects.filter((p) => p.city === c.slug).length;
  return `<div class="ctile">${cityThumb(c)}<div class="bd"><h3><a href="/cities/${c.slug}/">${esc(c.name)}</a></h3><p>${esc(RERA[c.rera].short)} · ${pc ? `${pc} projects on file` : 'Projects in verification'}</p></div></div>`; };
const bimg = (p, eager = false) => { const m = p.image.match(/^(.*)-(\d)$/); return photoImg(m[1], p.imageAlt, { n: +m[2], eager }); };
const bphoto = (p) => { const m = p.image.match(/^(.*)-(\d)$/); return photo(m[1], +m[2]); };
const postCard = (p) => `<article class="post-card"><div class="ph">${bimg(p)}</div><span class="cat">${esc(p.category)}</span><h3><a href="/blog/${p.slug}/">${esc(p.title)}</a></h3><p>${esc(p.description)}</p><span class="by">${esc(AUTHORS[p.author].name)}</span></article>`;
// News cards: type, headline, summary and source. Dates stay in the article schema, not on the cards.
const newsList = (items, empty) => items.length
  ? `<div class="ncards">${items.map((n) => `<article class="ncard"><span class="tag">${esc(n.kind || 'Launch')}</span><h3><a href="/news/${n.slug}/">${esc(n.title)}</a></h3><p>${esc(n.summary || '')}</p><span class="src">${n.sources && n.sources[0] ? 'Source: ' + esc(n.sources[0].label.split(':')[0]) : ''}</span></article>`).join('')}</div>`
  : `<div class="empty-state"><p>${empty}</p></div>`;
const sourcesList = (s) => s.length ? `<ol>${s.map((x) => `<li><a href="${esc(x.url)}" rel="noopener">${esc(x.label)}</a></li>`).join('')}</ol>`
  : `<p>Sources are listed here with access dates once the facts on this page are confirmed. Primary references: ${reraLink('delhi')}, ${reraLink('hreraGgm')}, ${reraLink('up')}.</p>`;
const mosaic = (slugs) => `<div class="mosaic">${slugs.map((sl) => featured.projects.find((p) => p.slug === sl)).filter(Boolean).map((p) => ({ ...p, dev: featured })).map((p) => `<a href="${projUrl(p)}">${img(photo(p.slug, COVER[p.slug], true), `${p.name}, ${cityBy[p.city].name}`, 800, 450)}<span>${esc(p.name)}, ${esc(cityBy[p.city].name)}</span></a>`).join('')}</div>`;

const FEATURE = `<section class="feature" aria-labelledby="feat-h"><div class="wrap">
  <div>
    <div class="eyebrow">Featured developer</div>
    <h2 id="feat-h">${esc(featured.name)}</h2>
    <p>${esc(featured.opener)}</p>
    <dl>
      <div><dt>Established</dt><dd>${esc(featured.founded)}</dd></div>
      <div><dt>Listed on</dt><dd>${esc(featured.listed.exchange)}</dd></div>
      <div><dt>NCR projects on file</dt><dd>${featured.projects.length}</dd></div>
      ${launches.find((p) => p.dev === featured || p.dev.slug === featured.slug) ? `<div><dt>Latest launch</dt><dd><a href="${projUrl(launches.find((p) => p.dev.slug === featured.slug))}">${esc(launches.find((p) => p.dev.slug === featured.slug).name)}</a></dd></div>` : ''}
      <div><dt>Cities</dt><dd>${featured.cities.map((c) => cityBy[c].name).join(', ')}</dd></div>
    </dl>
    <div class="actions"><a class="btn primary" href="/developers/${featured.slug}/">View ${esc(featured.name)} profile</a><a class="btn line" href="/blog/max-estates-projects-delhi-ncr-rera/">Projects with RERA numbers</a></div>
  </div>
  ${mosaic(['the-bungalows', 'estate-105', 'estate-361'])}
</div></section>`;

// ---------- Home ----------
{
  const nRera = allProjects.filter((p) => p.rera).length;
  const body = `
<section class="hero" aria-labelledby="h1">
  ${photoImg('estate-361', 'Residential towers at Estate 361 on Dwarka Expressway, Gurugram, at dusk', { n: 2, eager: true })}
  <div class="wrap">
    <div>
      <div class="eyebrow">Delhi · Gurugram · Noida · Ghaziabad · Faridabad</div>
      <h1 id="h1">Real Estate Developers in Delhi NCR</h1>
      <p class="lede">Profiles of the developers building across the capital region, their RERA-registered projects and their latest launches. Every fact is taken from a RERA portal or an official source.</p>
      <div class="actions"><a class="btn light" href="/developers/">Explore developers</a><a class="btn ghost" href="/projects/">View projects</a></div>
    </div>
    <div class="finder">
      <h2>Find a developer</h2>
      <p>Browse by city, developer or project type.</p>
      <div class="grp"><span>By city</span><ul class="chips">${CITIES.map((c) => `<li><a href="/cities/${c.slug}/">${esc(c.name)}</a></li>`).join('')}</ul></div>
      <div class="grp"><span>Developers</span><ul class="chips"><li><a class="on" href="/developers/${featured.slug}/">${esc(featured.name)}</a></li>${others.filter((d) => d.officialSite).slice(0, 4).map((d) => `<li><a href="/developers/${d.slug}/">${esc(d.name)}</a></li>`).join('')}</ul></div>
      <div class="grp"><span>Project type</span><ul class="chips"><li><a href="/projects/#residential">Residential</a></li><li><a href="/projects/#commercial">Office and commercial</a></li><li><a href="/new-launches/">New launches</a></li></ul></div>
    </div>
    <div class="hsearch">${SBAR()}</div>
  </div>
  <span class="credit">Estate 361, Gurugram. ${credit(featured)}</span>
</section>
<div class="wrap"><div class="stats">
  <div><b>${DEVELOPERS.length}</b><span>Developers profiled</span></div>
  <div><b>${allProjects.length}</b><span>NCR projects on file</span></div>
  <div><b>${nRera}</b><span>With RERA numbers listed</span></div>
  <div><b>${CITIES.length}</b><span>Cities covered</span></div>
</div></div>
<section class="logostrip" aria-labelledby="ls-h"><div class="wrap"><h2 id="ls-h">Developers on file</h2><ul>${withLogo().map((d) => `<li><a href="/developers/${d.slug}/" title="${esc(d.name)}">${logoImg(d)}</a></li>`).join('')}</ul></div></section>
${FEATURE}
<section class="band" aria-labelledby="proj-h"><div class="wrap">
  <div class="shead"><div><div class="eyebrow">Projects</div><h2 id="proj-h">Featured projects in Delhi NCR</h2><p>Each project shows the RERA registration published by its developer.</p></div><a class="more" href="/projects/">All projects</a></div>
  <div class="grid g3">${allProjects.filter((p) => p.type === 'Residential').slice(0, 6).map(pcard).join('')}</div>
</div></section>
<section class="band alt" aria-labelledby="dev-h"><div class="wrap">
  <div class="shead"><div><div class="eyebrow">Directory</div><h2 id="dev-h">Developers we cover</h2><p>Every profile follows one template: company facts, official website, NCR projects with RERA numbers, news and sources.</p></div><a class="more" href="/developers/">A to Z directory</a></div>
  <div class="grid g4">${devsOrdered.map(dtile).join('')}</div>
</div></section>
<section class="band" aria-labelledby="city-h"><div class="wrap">
  <div class="shead"><div><div class="eyebrow">Cities</div><h2 id="city-h">Developers by city</h2><p>Each city page names the RERA authority that registers projects there.</p></div><a class="more" href="/cities/">All cities</a></div>
  <div class="grid g3">${CITIES.filter((c) => c.priority === 1).map(ctile).join('')}</div>
</div></section>
<section class="band" aria-labelledby="how-h"><div class="wrap">
  <div class="shead"><div><div class="eyebrow">How we verify</div><h2 id="how-h">Every fact has a source and a date</h2><p>The same three checks run for every developer and project on this site.</p></div><a class="more" href="/methodology/">Methodology</a></div>
  <div class="steps">
    <div><h3>Matched to RERA</h3><p>Each registration number is taken from the developer's project page and checked against the RERA authority that covers the city.</p></div>
    <div><h3>Taken from the developer</h3><p>Company details, homes offered and published prices come from the developer's official website, which every profile links to.</p></div>
    <div><h3>Dated and corrected</h3><p>Every fact links to its source. Errors reported with an official source are fixed and logged on the <a href="/corrections/">corrections page</a>.</p></div>
  </div>
</div></section>
<section class="band alt" aria-labelledby="auth-h"><div class="wrap">
  <div class="shead"><div><div class="eyebrow">RERA</div><h2 id="auth-h">Check a project with the right authority</h2><p>Delhi NCR spans three states, so projects are registered with different RERA authorities.</p></div><a class="more" href="/rera/">RERA guide</a></div>
  <div class="auths">${Object.entries(RERA).map(([k, r]) => `<a href="${r.url}" rel="noopener"><b>${esc(r.short)}</b><span>${esc(CITIES.filter((c) => c.rera === k).map((c) => c.name).join(', ') || r.name)}</span></a>`).join('')}</div>
</div></section>
<section class="band alt" aria-labelledby="blog-h"><div class="wrap">
  <div class="shead"><div><div class="eyebrow">Insights</div><h2 id="blog-h">From the blog</h2></div><a class="more" href="/blog/">All articles</a></div>
  <div class="grid g3">${POSTS.slice(0, 3).map(postCard).join('')}</div>
</div></section>
<section class="band" aria-labelledby="news-h"><div class="wrap cols">
  <div><div class="shead"><div><div class="eyebrow">News</div><h2 id="news-h">Latest launches and news</h2></div><a class="more" href="/news/">All news</a></div>
  ${newsList(allNews.slice(0, 6), 'News items appear here as they are verified.')}</div>
  <aside class="side">
    <div class="box dark"><h2>Top builders in Delhi NCR</h2><p>Developers that meet published, checkable criteria.</p><a href="/top-builders-delhi-ncr/">See the list</a></div>
    <div class="box"><h2>Check a project on RERA</h2><p>Which authority covers which city, and how to read a registration.</p><a href="/rera/">RERA guide</a></div>
  </aside>
</div></section>
<section class="band tight" aria-labelledby="pop-h"><div class="wrap">
  <h2 id="pop-h" style="font-size:24px">Popular searches</h2>
  <ul class="cloud">${[
    ...CITIES.map((c) => [`/cities/${c.slug}/`, `Real estate developers in ${c.name}`]),
    ...CITIES.filter((c) => c.priority === 1).map((c) => [`/new-launches/${c.slug}/`, `New launch projects in ${c.name}`]),
    ...allProjects.filter((p) => p.rera).map((p) => [projUrl(p), `${p.name} RERA number`]),
    ...devsOrdered.filter((d) => d.officialSite).map((d) => [`/developers/${d.slug}/`, `${d.name} projects in Delhi NCR`]),
    ['/top-builders-delhi-ncr/', 'Top builders in Delhi NCR'], ['/blog/rbi-repo-rate-december-2026-delhi-ncr-home-loans/', 'Repo rate and home loans'], ['/blog/delhi-ncr-cities-districts-list/', 'Delhi NCR cities list'],
  ].map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul>
</div></section>`;
  page('/', { faqTitle: 'About this directory',
    faq: [
      ['What does Delhi Real Estate Developers cover?', `Profiles of ${DEVELOPERS.length} developers active in Delhi NCR, ${allProjects.length} projects with their RERA registration numbers, city pages for ${CITIES.map((c) => esc(c.name)).join(', ')}, new launches and news.`],
      ['Where do the facts come from?', 'RERA portals first, then official developer websites, stock exchange filings, government sources and reliable press. Every page lists its sources. See the <a href="/methodology/">methodology</a>.'],
      ['Which RERA authority covers which part of Delhi NCR?', 'RERA Delhi covers Delhi. HRERA Gurugram covers Gurugram and HRERA Panchkula covers Faridabad and the rest of Haryana. UP RERA covers Noida, Greater Noida and Ghaziabad. Details are in the <a href="/rera/">RERA guide</a>.'],
      ['Does this site sell property?', 'No. It is a directory. Prices, brochures and bookings are handled by each developer on its official website, which every profile links to.'],
      ['How are the top builders chosen?', 'Developers must meet three published criteria that anyone can check against RERA portals and official websites. See <a href="/top-builders-delhi-ncr/">Top builders in Delhi NCR</a>.'],
    ],
    title: 'Real Estate Developers in Delhi NCR | Projects, RERA and Launches',
    description: 'Directory of real estate developers in Delhi NCR with RERA-registered projects in Gurugram, Noida and Delhi, new launches, news and city guides.',
    body, image: photo('estate-361', 2),
    ld: [{ '@context': 'https://schema.org', '@graph': [ORG_LD, { '@type': 'WebSite', '@id': D + '/#website', name: SITE.name, url: D + '/', publisher: { '@id': D + '/#org' }, inLanguage: 'en-IN' }] }],
  });
}

// Company overview built from the developer's own website (data/developers.mjs PROFILES).
function companySections(d) {
  const p = d.profile; if (!p) return '';
  const host0 = d.officialSite ? esc(host(d.officialSite)) : 'its official website';
  const intro = (p.tagline || p.purpose || p.parent) ? `<div class="idbar">${p.tagline ? `<div><span>Philosophy</span><b>${esc(p.tagline)}</b></div>` : ''}${p.purpose ? `<div><span>Stated purpose</span><b>${esc(p.purpose)}</b></div>` : ''}${p.parent ? `<div><span>Group</span><b>${esc(p.parent)}</b></div>` : ''}</div>` : '';
  return `<section aria-labelledby="ov-h"><h2 id="ov-h">About ${esc(d.name)}</h2>${intro}
  ${p.about.map((x) => `<p>${esc(x)}</p>`).join('')}
  <p class="muted small">Company details and figures are as stated on ${host0}.</p></section>
  ${p.segments ? `<section aria-labelledby="sg-h"><h2 id="sg-h">What ${esc(d.name)} builds</h2><div class="seg">${p.segments.map(([t, x]) => `<div><h3>${esc(t)}</h3><p>${esc(x)}</p></div>`).join('')}</div></section>` : ''}
  ${p.milestones ? `<section aria-labelledby="ms-h"><h2 id="ms-h">Milestones</h2><ol class="timeline">${p.milestones.map(([y, x]) => `<li><b>${esc(y)}</b><p>${esc(x)}</p></li>`).join('')}</ol></section>` : ''}
  ${p.philosophy ? `<section aria-labelledby="ph-h"><h2 id="ph-h">Design philosophy</h2><p>The company groups its approach under these headings:</p><ul class="chips static">${p.philosophy.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${p.values ? `<div class="seg three">${p.values.map(([t, x]) => `<div><h3>${esc(t)}</h3><p>${esc(x)}</p></div>`).join('')}</div>` : ''}</section>` : ''}
  ${p.leadership ? `<section aria-labelledby="ld-h"><h2 id="ld-h">Leadership</h2><ul class="people">${p.leadership.map(([n, r]) => `<li><b>${esc(n)}</b><span>${esc(r)}</span></li>`).join('')}</ul></section>` : ''}
  ${p.awards ? `<section aria-labelledby="aw-h"><h2 id="aw-h">Recent awards listed by the company</h2>${table(['Award', 'Given by', 'Year'], p.awards.map(([a, b, y]) => [esc(a), esc(b), esc(y)]))}</section>` : ''}`;
}

// ---------- Developers directory ----------
{
  const cr = crumbs([['/developers/', 'Developers']]);
  const letters = [...new Set(devsAZ.map((d) => d.name[0].toUpperCase()))];
  const row = (d) => [`<strong>${esc(d.name)}</strong>${d.featured ? ' <span class="star">Featured</span>' : ''}`,
    d.officialSite ? `<a href="${esc(d.officialSite)}" rel="noopener">${esc(host(d.officialSite))}</a>` : tbc(),
    d.cities.length ? d.cities.map((c) => `<a href="/cities/${c}/">${esc(cityBy[c].name)}</a>`).join(', ') : tbc(),
    d.projects.length ? String(d.projects.length) : tbc('In verification'), `<a href="/developers/${d.slug}/">Profile</a>`];
  const body = pageHead({ figure: LOGOWALL(), eyebrow: 'Directory', h1: 'Real Estate Developers in Delhi NCR: A to Z',
    lede: `${DEVELOPERS.length} developers are profiled so far. Each profile lists company facts, the official website and NCR projects with RERA numbers. More developers are added as their records are checked.`,
    meta: [updatedMeta, '<a href="/methodology/">How developers are added</a>'] }) + `
<section class="band tight"><div class="wrap">
  <div class="grid g4" style="margin-bottom:48px">${devsOrdered.map(dtile).join('')}</div>
  <h2>Developers at a glance</h2>
  <p class="muted">Company facts as stated on each developer's official website. Blank cells are still being checked.</p>
  ${table(['Developer', 'Established', 'Listed', 'Based in', 'Business lines', 'Projects on file'], devsOrdered.filter((d) => d.profile || d.founded || d.listed).map((d) => [`<a href="/developers/${d.slug}/"><strong>${esc(d.name)}</strong></a>`, val(d.founded), d.listed ? esc(d.listed.exchange) : d.listed === false ? 'No' : tbc(), d.hq ? esc(d.hq.split(',').slice(-2).join(',').trim()) : tbc(), d.profile?.segments ? esc(d.profile.segments.map(([t, x]) => t === 'Business lines' ? x.replace(/, as listed on its website|\.$/g, '') : t.replace(/:.*/, '')).join(', ')) : tbc(), d.projects.length ? String(d.projects.length) : tbc('In verification')]))}
  <h2 style="margin-top:48px">Full list</h2>
  <ul class="chips" style="margin:0 0 18px">${letters.map((l) => `<li><a href="#l-${l}">${l}</a></li>`).join('')}</ul>
  ${letters.map((l) => `<h3 id="l-${l}" style="font-family:var(--serif);font-size:26px;margin:28px 0 12px;color:var(--sand)">${l}</h3>` + table(['Developer', 'Official website', 'NCR cities', 'Projects on file', ''], devsAZ.filter((d) => d.name[0].toUpperCase() === l).map(row))).join('')}
  <h2 style="margin-top:48px">Browse by city</h2><ul class="chips">${CITIES.map((c) => `<li><a href="/cities/${c.slug}/">${esc(c.name)}</a></li>`).join('')}</ul>
</div></section>`;
  page('/developers/', { title: 'Real Estate Developers in Delhi NCR: A to Z List', active: '/developers/', crumbs: cr, feature: FEATURE,
    description: `A to Z list of ${DEVELOPERS.length} real estate developers in Delhi NCR with official websites, cities and RERA-registered projects.`, body,
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Real Estate Developers in Delhi NCR', url: D + '/developers/', isPartOf: { '@id': D + '/#website' },
      mainEntity: { '@type': 'ItemList', itemListElement: devsOrdered.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: `${D}/developers/${d.slug}/` })) } }] });
}

// ---------- Developer profiles and project pages ----------
for (const d of DEVELOPERS) {
  const cr = crumbs([['/developers/', 'Developers'], [`/developers/${d.slug}/`, d.name]]);
  const ps = d.projects.map((p) => ({ ...p, dev: d }));
  const listed = d.listed === null ? tbc() : d.listed === false ? 'Not listed' : `${esc(d.listed.exchange)}${d.listed.symbol ? `<br><span class="muted">${esc(d.listed.symbol)}</span>` : ''}`;
  const opener = d.opener ? esc(d.opener) : d.profile?.about ? `Company profile of ${esc(d.name)}: who it is, what it builds and who leads it, taken from its official website, with its Delhi NCR projects and RERA numbers as they are verified.` : `This profile covers ${esc(d.name)} and its projects in Delhi NCR. Company facts and the project list are being checked against RERA records and the developer's official website, and appear here once confirmed.`;
  // Featured developer: same order as its official site.
  const OFFICIAL = ['the-bungalows', 'the-terraces', 'estate-105', 'max-one', 'estate-361', 'estate-360', 'estate-128', 'max-district', 'max-square-two', 'max-house', 'max-square', 'max-towers'];
  if (d.featured) ps.sort((a, b) => (OFFICIAL.indexOf(a.slug) + 1 || 99) - (OFFICIAL.indexOf(b.slug) + 1 || 99));
  const res = ps.filter((p) => p.type === 'Residential'), com = ps.filter((p) => p.type !== 'Residential');
  const rows = (list) => list.map((p) => [`<a href="${projUrl(p)}"><strong>${esc(p.name)}</strong></a>`, `${esc(p.sector ? p.sector + ', ' : '')}${esc(cityBy[p.city].name)}`, esc(p.units ? p.units.join(', ') : p.config || ''), esc(priceText(p)), p.rera ? `${reraOf(p)}<br>${reraCheck(p)}` : '<span class="muted">Not shown on official page</span>']);
  const hero = d.featured
    ? `<section class="phero">${photoImg('max-towers', 'Max Towers office building, Sector 16B, Noida', { n: 2, eager: true })}<div class="wrap">${cr.html}${d.logo ? `<span class="hlogo">${logoImg(d, true)}</span>` : ''}<div class="eyebrow tagline">Live Well · Work Well</div><h1>${esc(d.name)}: Projects and Profile in Delhi NCR</h1><p class="lede">${opener}</p></div><span class="credit">Max Towers, Noida. ${credit(d)}</span></section>`
    : pageHead({ eyebrow: 'Developer profile', h1: `${d.name}: Projects and Profile in Delhi NCR`, lede: opener, meta: [d.verifiedOn ? '' : 'Verification in progress', updatedMeta], figure: `<figure class="logo-card${d.logo ? '' : ' mono'}">${logoImg(d, true)}</figure>` });
  const body = hero + `
<div class="band"><div class="wrap cols"><div class="prose">
  <section aria-labelledby="facts-h"><h2 id="facts-h">Key facts</h2>
  <dl class="facts-box">
    <div><dt>Official website</dt><dd>${d.officialSite ? `<a href="${esc(d.officialSite)}" rel="noopener">${esc(host(d.officialSite))}</a>` : tbc()}</dd></div>
    <div><dt>Headquarters</dt><dd>${val(d.hq)}</dd></div>
    <div><dt>Stock listing</dt><dd>${listed}</dd></div>
    <div><dt>Established</dt><dd>${val(d.founded)}</dd></div>
    <div><dt>NCR cities active</dt><dd>${d.cities.length ? d.cities.map((c) => `<a href="/cities/${c}/">${esc(cityBy[c].name)}</a>`).join(', ') : tbc()}</dd></div>
    <div><dt>NCR projects on file</dt><dd>${ps.length ? `${ps.length} (${res.length} residential, ${com.length} commercial)` : tbc()}</dd></div>
  </dl></section>
  ${companySections(d)}
  ${d.featured ? `<section aria-labelledby="tb-h"><h2 id="tb-h">Among the top builders in Delhi NCR</h2>
  <p>By FY26 sales bookings, ${esc(d.name)} ranks #8 in our <a href="/blog/top-10-builders-in-delhi-ncr/">top 10 builders in Delhi NCR</a> and #7 in our <a href="/blog/top-10-builders-in-gurugram/">top 10 builders in Gurugram</a>.</p></section>
  <section aria-labelledby="lw-h"><h2 id="lw-h">Live Well: residential projects</h2><div class="grid g2">${res.map(pcard).join('')}</div></section>
  <section aria-labelledby="ww-h"><h2 id="ww-h">Work Well: commercial projects</h2><div class="grid g2">${com.map(pcard).join('')}</div></section>`
  : ps.length ? `<section aria-labelledby="pg-h"><h2 id="pg-h">Featured ${esc(d.name)} projects</h2><div class="grid g2">${ps.slice(0, 4).map(pcard).join('')}</div></section>` : ''}
  <section aria-labelledby="res-h"><h2 id="res-h">Residential projects in Delhi NCR</h2>
  ${table(['Project', 'Location', 'Homes', 'Price', 'RERA registration'], rows(res), 'Projects will be listed after each RERA registration is matched to the portal record.')}</section>
  ${com.length ? `<section aria-labelledby="com-h"><h2 id="com-h">Office and commercial projects</h2>${table(['Project', 'Location', 'Use', 'Price', 'RERA registration'], rows(com))}</section>` : ''}
  <section aria-labelledby="del-h"><h2 id="del-h">Delivery and possession record</h2>
  <p>Possession dates, OC status and the delivery record for ${esc(d.name)} projects are tracked on ${record}.</p></section>
  <section aria-labelledby="news-h"><h2 id="news-h">Recent news</h2>${newsList(d.news, `No news items on ${esc(d.name)} yet.`)}</section>
  <section aria-labelledby="src-h"><h2 id="src-h">Sources</h2>${sourcesList(d.sources)}</section>
</div>
<aside class="side">
  ${d.officialSite ? `<div class="box dark"><h2>Official website</h2><p>Brochures, prices and enquiries are handled by the developer.</p><a href="${esc(d.officialSite)}" rel="noopener">Visit ${esc(host(d.officialSite))}</a></div>` : ''}
  <div class="box"><h2>Related</h2><ul class="linklist"><li><a href="/developers/">All developers</a></li><li><a href="/top-builders-delhi-ncr/">Top builders in Delhi NCR</a></li><li><a href="/projects/">All projects</a></li><li><a href="/rera/">How to check RERA</a></li></ul></div>
  <div class="box"><h2>Spotted an error?</h2><p>Send the page link and an official source.</p><a href="/contact/">Request a correction</a></div>
</aside></div></div>`;
  const dfaq = [
    ...(d.officialSite ? [[`What is the official website of ${esc(d.name)}?`, `The official website is <a href="${esc(d.officialSite)}" rel="noopener">${esc(host(d.officialSite))}</a>. Brochures, prices and enquiries are handled there.`]] : []),
    ...(d.founded ? [[`When was ${esc(d.name)} established?`, `${esc(d.name)} was established in ${esc(d.founded)}, according to its official website.`]] : []),
    ...(d.hq ? [[`Where is ${esc(d.name)} based?`, `${esc(d.hq)}.`]] : []),
    ...(d.listed ? [[`Is ${esc(d.name)} a listed company?`, `Yes. It is listed on the ${esc(d.listed.exchange)}${d.listed.symbol ? ` (${esc(d.listed.symbol)})` : ''}.`]] : d.listed === false ? [[`Is ${esc(d.name)} a listed company?`, 'No. It is not listed on a stock exchange.']] : []),
    ...(d.profile?.parent ? [[`Which group does ${esc(d.name)} belong to?`, `${esc(d.name)} is part of ${esc(d.profile.parent)}.`]] : []),
    ...(d.profile?.leadership ? [[`Who leads ${esc(d.name)}?`, d.profile.leadership.slice(0, 3).map(([n, r]) => `${esc(n)}, ${esc(r)}`).join('; ') + '.']] : []),
    ...(ps.length ? [[`Which ${esc(d.name)} projects are in Delhi NCR?`, `${ps.length} projects are on file: ${ps.map((p) => `<a href="${projUrl(p)}">${esc(p.name)}</a> (${esc(cityBy[p.city].name)})`).join(', ')}.`]] : []),
    ...(ps.some((p) => p.rera) ? [[`How do I check a ${esc(d.name)} project on RERA?`, `Each project page lists its registration number. Search that number on the ${[...new Set(ps.filter((p) => p.rera).map((p) => p.reraBody))].map((k) => reraLink(k)).join(' or ')} portal. See the <a href="/rera/">RERA guide</a>.`]] : []),
  ];
  page(`/developers/${d.slug}/`, { faq: dfaq, faqTitle: `${esc(d.name)}: common questions`, title: devSeoTitle(d), active: '/developers/', crumbs: cr, feature: d.featured ? '' : FEATURE, inHero: d.featured,
    description: devSeoDesc(d),
    body, noindex: !hasData(d) && !d.officialSite, image: d.featured ? photo('max-towers', 2) : '/img/og-default.jpg',
    ld: [{ '@context': 'https://schema.org', '@type': 'Organization', name: d.name, ...(d.officialSite ? { url: d.officialSite, sameAs: [d.officialSite] } : {}), ...(d.logo ? { logo: abs(d.logo.src) } : {}), ...(d.profile?.legalName ? { legalName: d.profile.legalName } : {}), ...(d.profile?.tagline ? { slogan: d.profile.tagline } : {}),
      ...(d.profile?.about ? { description: d.profile.about[0] } : {}), ...(d.profile?.parent ? { parentOrganization: { '@type': 'Organization', name: d.profile.parent } } : {}),
      ...(d.profile?.leadership ? { member: d.profile.leadership.map(([n, r]) => ({ '@type': 'OrganizationRole', roleName: r, member: { '@type': 'Person', name: n } })) } : {}),
      ...(d.profile?.awards ? { award: d.profile.awards.map(([a, b, y]) => `${a}, ${b} ${y}`) } : {}), ...(d.hq ? { address: d.hq } : {}), ...(d.founded ? { foundingDate: d.founded } : {}),
      ...(ps.length ? { subjectOf: { '@type': 'ItemList', itemListElement: ps.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: D + projUrl(p) })) } } : {}) }] });

  for (const p of ps) {
    const pcr = crumbs([['/developers/', 'Developers'], [`/developers/${d.slug}/`, d.name], [projUrl(p), p.name]]);
    const c = cityBy[p.city];
    const n2 = COVER[p.slug] === 1 ? 2 : 1;
    const siblings = ps.filter((x) => x.slug !== p.slug && (x.city === p.city || x.type === p.type)).slice(0, 4);
    const facts = [
      ['Developer', `<a href="/developers/${d.slug}/">${esc(d.name)}</a>`],
      ['Location', `${esc(p.sector ? p.sector + ', ' : '')}<a href="/cities/${c.slug}/">${esc(c.name)}</a>`],
      ['Project type', esc(p.type)],
      ...(p.units ? [] : [[p.type === 'Residential' ? 'Homes' : 'Use', p.config ? esc(p.config) : tbc()]]),
      ['RERA registration', p.rera ? `${reraOf(p)}<br>${reraCheck(p)}` : '<span class="muted">Not shown on the developer\'s project page</span>'],
      ['Regulator', esc(RERA[p.reraBody || c.rera].name)],
      ['Price', esc(priceText(p))],
      ...(p.units ? [[p.type === 'Residential' ? 'Unit types' : 'Spaces', esc(p.units.join(', '))]] : []),
      ...(p.status ? [['Status', esc(p.status)]] : []),
      ...(p.keyFacts || []).map(([k, v]) => [esc(k), esc(v)]),
      ...(p.launchDate ? [['Launch date', `${fmtDate(p.launchDate)} (per developer)`]] : []),
      ...(p.extra || []).map(([k, v]) => [esc(k), esc(v)]),
    ];
    const pbody = `<section class="phero">${projImg(p, true)}<div class="wrap">${pcr.html}<div class="eyebrow" style="color:#e2c39b">${esc(p.type)} · ${esc(c.name)}</div><h1>${esc(p.name)} by ${esc(d.name)}, ${esc(c.name)}</h1>
<p class="lede">${esc(p.name)} is a ${esc(p.type.toLowerCase())} project by ${esc(d.name)} in ${esc(p.sector ? p.sector + ', ' : '')}${esc(c.name)}.${p.rera ? ` It is registered with ${esc(RERA[p.reraBody].short)} under ${esc(p.rera)}.` : ''}</p>${isRera(p.source) ? '' : `<div class="actions" style="margin-top:18px"><a class="btn light" href="${esc(p.source)}" rel="noopener">Official ${esc(p.name)} website</a>${p.rera ? `<a class="btn ghost" href="${esc(p.reraUrl || RERA[p.reraBody].url)}" rel="noopener">Check on ${esc(RERA[p.reraBody].short)}</a>` : ''}</div>`}</div>${p.imageUrl ? `<span class="credit">Image: ${esc(p.imageCredit || d.name)}</span>` : hasPhoto(p.slug) ? `<span class="credit">${credit(d)}</span>` : ''}</section>
<div class="wrap"><ul class="hstrip">
  <li><span>Project type</span><b>${esc(p.type)}</b></li>
  <li><span>Location</span><b>${esc(p.sector || c.name)}</b></li>
  <li><span>${p.type === 'Residential' ? 'Configuration' : 'Use'}</span><b>${esc(p.units ? p.units.slice(0, 3).join(', ') : p.config || 'To be confirmed')}</b></li>
  <li><span>${p.price ? 'Starting price' : 'Price'}</span><b>${esc(priceText(p))}</b></li>
</ul></div>
<div class="band"><div class="wrap cols"><div class="prose">
  <section aria-labelledby="f-h"><h2 id="f-h">Project facts</h2><dl class="facts-box">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  <p class="muted" style="margin-top:12px;font-size:14px">${isRera(p.source) ? 'From the HRERA Gurugram project page' : "From the developer's project page and the RERA portal"}.</p></section>
  <section aria-labelledby="pr-h"><h2 id="pr-h">${esc(p.name)} price</h2><p class="price">${esc(priceText(p))}</p><p class="muted">${p.price ? `Starting price as listed on the official project page. Prices change; confirm with the developer.` : `The developer does not publish a price for this project. Ask the developer for the current price list${isRera(p.source) ? '' : ` through the <a href="${esc(p.source)}" rel="noopener">official project page</a>`}.`}</p></section>
  ${p.units ? `<section aria-labelledby="u-h"><h2 id="u-h">${p.type === 'Residential' ? 'Unit types and configuration' : 'Spaces'}</h2><ul class="chips units">${p.units.map((u) => `<li>${esc(u)}</li>`).join('')}</ul></section>` : ''}
  ${p.amenities && p.amenities.length ? `<section aria-labelledby="am-h"><h2 id="am-h">${esc(p.name)} amenities</h2><ul class="amen">${p.amenities.map((a) => `<li>${esc(a)}</li>`).join('')}</ul><p class="muted" style="font-size:14px">As listed by ${esc(d.name)} on the official project page. Some may be part of later phases.</p></section>` : ''}
  ${p.imageUrl ? `<section aria-labelledby="g-h"><h2 id="g-h">Images</h2><div class="gallery">${[p.imageUrl, p.image2Url].filter(Boolean).map((u, i) => `<figure>${img(u, `${p.name}, ${c.name}, image ${i + 1}`, 1600, 900)}<figcaption>${esc(p.name)}. Image: ${esc(p.imageCredit || d.name)}</figcaption></figure>`).join('')}</div></section>` : hasPhoto(p.slug) ? `<section aria-labelledby="g-h"><h2 id="g-h">Images</h2><div class="gallery">${[COVER[p.slug] || 1, n2].map((n) => `<figure>${photoImg(p.slug, `${p.name}, ${c.name}, image ${n}`, { n })}<figcaption>${esc(p.name)}. ${credit(d)}</figcaption></figure>`).join('')}</div></section>` : ''}
  <section aria-labelledby="loc-h"><h2 id="loc-h">Location and locality</h2>
  <dl class="facts-box"><div><dt>${isRera(p.source) ? 'Address as registered' : 'Address on developer site'}</dt><dd>${esc(p.sector ? p.sector + ', ' : '')}${esc(c.name)}</dd></div><div><dt>District</dt><dd>${esc(c.district)}</dd></div><div><dt>Development authority</dt><dd>${esc(c.authority)}</dd></div><div><dt>RERA authority</dt><dd>${reraLink(p.reraBody || c.rera)}</dd></div></dl>
  <p style="margin-top:12px"><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(p.name + ' ' + d.name + ' ' + (p.sector || '') + ' ' + c.name)}" rel="noopener">View ${esc(p.name)} on Google Maps</a> · <a href="/cities/${c.slug}/">All developers in ${esc(c.name)}</a></p>
  ${allProjects.filter((x) => x.city === p.city && x.slug !== p.slug).length ? `<h3 style="margin-top:26px">Other projects in ${esc(c.name)}</h3><div class="grid g2">${allProjects.filter((x) => x.city === p.city && x.slug !== p.slug).slice(0, 2).map(pcard).join('')}</div>` : ''}</section>
  <section aria-labelledby="pos-h"><h2 id="pos-h">Possession and OC status</h2><p>Construction progress, possession dates and OC status for ${esc(p.name)} are tracked on ${record}.</p></section>
  <section aria-labelledby="s-h"><h2 id="s-h">Sources</h2><ol>${isRera(p.source) ? '' : `<li><a href="${esc(p.source)}" rel="noopener">${esc(p.name)}, official project page</a></li>`}${p.rera ? `<li><a href="${esc(p.reraUrl || RERA[p.reraBody].url)}">${esc(RERA[p.reraBody].name)}${p.reraUrl ? `: ${esc(p.name)} record` : ''}</a></li>` : ''}</ol></section>
</div>
<aside class="side">
  ${isRera(p.source) ? `<div class="box dark"><h2>RERA record</h2><p>Registration, promoter and approval documents for ${esc(p.name)} on the regulator's portal. Brochure and prices are handled by ${esc(d.name)}.</p><a href="${esc(p.source)}" rel="noopener">Open on ${esc(host(p.source))}</a>${d.officialSite ? `<p style="margin-top:10px"><a href="${esc(d.officialSite)}" rel="noopener">${esc(d.name)} website</a></p>` : ''}</div>` : `<div class="box dark"><h2>Official project page</h2><p>Brochure, floor plans and enquiries are handled by ${esc(d.name)}.</p><a href="${esc(p.source)}" rel="noopener">Open on ${esc(host(p.source))}</a></div>`}
  ${siblings.length ? `<div class="box"><h2>More from ${esc(d.name)}</h2><ul class="linklist">${siblings.map((x) => `<li><a href="${projUrl(x)}">${esc(x.name)}</a><span class="muted">${esc(cityBy[x.city].name)}</span></li>`).join('')}</ul></div>` : ''}
  <div class="box"><h2>Explore ${esc(c.name)}</h2><ul class="linklist"><li><a href="/cities/${c.slug}/">Developers in ${esc(c.name)}</a></li><li><a href="/new-launches/${c.slug}/">New launches in ${esc(c.name)}</a></li></ul></div>
</aside></div></div>`;
    const pfaq = [
      [`Who is the developer of ${esc(p.name)}?`, `${esc(p.name)} is developed by <a href="/developers/${d.slug}/">${esc(d.name)}</a>.`],
      [`Where is ${esc(p.name)} located?`, `${esc(p.sector ? p.sector + ', ' : '')}${esc(c.name)}. The area falls under the ${esc(c.authority)}.`],
      ...(p.rera ? [[`What is the RERA number of ${esc(p.name)}?`, `${esc(p.name)} is registered with ${esc(RERA[p.reraBody].name)} under <code>${esc(p.rera)}</code>. ${reraCheck(p)}.`]] : [[`Is ${esc(p.name)} registered with RERA?`, `The developer's project page does not show a RERA number for ${esc(p.name)}. Check the RERA portal before relying on this.`]]),
      ...(p.config ? [[`What does ${esc(p.name)} offer?`, `${esc(p.config)}.`]] : []),
      ...(p.price ? [[`What is the starting price of ${esc(p.name)}?`, `${esc(p.price.text)}, as listed on the developer's project page. Confirm the current price with the developer.`]] : []),
      ...(p.launchDate ? [[`When was ${esc(p.name)} launched?`, `${fmtDate(p.launchDate)}, according to the developer.`]] : []),
    ];
    page(projUrl(p), { faq: pfaq, faqTitle: `${esc(p.name)}: common questions`, title: projSeoTitle(p, d, c), active: '/projects/', crumbs: pcr, inHero: true,
      description: projSeoDesc(p, d, c), body: pbody,
      image: p.imageUrl || (hasPhoto(p.slug) ? photo(p.slug) : '/img/og-default.jpg'),
      ld: [{ '@context': 'https://schema.org', '@type': p.type === 'Residential' ? 'ApartmentComplex' : 'Place', name: p.name, url: D + projUrl(p),
        address: { '@type': 'PostalAddress', addressLocality: c.name, addressRegion: c.rera === 'up' ? 'Uttar Pradesh' : c.rera === 'delhi' ? 'Delhi' : 'Haryana', addressCountry: 'IN', ...(p.sector ? { streetAddress: p.sector } : {}) },
        ...(hasPhoto(p.slug) ? { image: D + photo(p.slug) } : {}), ...(p.rera ? { identifier: p.rera } : {}) }] });
  }
}

// ---------- Projects hub ----------
{
  const cr = crumbs([['/projects/', 'Projects']]);
  const res = allProjects.filter((p) => p.type === 'Residential'), com = allProjects.filter((p) => p.type !== 'Residential');
  const body = pageHead({ figure: fig('estate-360', 1), eyebrow: 'Projects', h1: 'Real Estate Projects in Delhi NCR', lede: `${allProjects.length} projects on file, each with the RERA registration published by its developer and a link to check it on the portal. Projects from more developers are added as they are verified.`, meta: [updatedMeta] }) + `
<section class="band tight"><div class="wrap">${SBAR()}<p id="sres" class="muted small" aria-live="polite"></p></div></section>
<section class="band tight" id="residential" data-sec><div class="wrap"><div class="shead"><h2>Residential projects</h2></div><div class="grid g3">${res.map(pcard).join('')}</div></div></section>
<section class="band alt" id="commercial" data-sec><div class="wrap"><div class="shead"><h2>Office and commercial projects</h2></div><div class="grid g3">${com.map(pcard).join('')}</div></div></section>
<section class="band"><div class="wrap"><h2>All projects with RERA numbers</h2>${table(['Project', 'Developer', 'City', 'Type', 'RERA registration'], allProjects.map((p) => [`<a href="${projUrl(p)}">${esc(p.name)}</a>`, `<a href="/developers/${p.dev.slug}/">${esc(p.dev.name)}</a>`, esc(cityBy[p.city].name), esc(p.type), reraOf(p)]))}</div></section>`;
  page('/projects/', { title: 'Real Estate Projects in Delhi NCR with RERA Numbers', active: '/projects/', crumbs: cr, body: body + FILTER_JS,
    description: 'Residential and office projects in Delhi NCR with RERA registration numbers, locations and developer links.',
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Real Estate Projects in Delhi NCR', url: D + '/projects/', mainEntity: { '@type': 'ItemList', itemListElement: allProjects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: D + projUrl(p) })) } }] });
}

// ---------- Cities ----------
{
  const cr = crumbs([['/cities/', 'Cities']]);
  const body = pageHead({ figure: fig('estate-361', 1), eyebrow: 'Cities', h1: 'Real Estate Developers by City in Delhi NCR', lede: 'Delhi NCR projects are registered with four RERA authorities depending on location. Each city page lists the developers and projects registered there.', meta: [updatedMeta] }) + `
<section class="band tight"><div class="wrap"><div class="grid g3">${CITIES.map(ctile).join('')}</div>
<h2 style="margin-top:56px">Which RERA authority covers which city</h2>${table(['City', 'RERA authority', 'Portal'], CITIES.map((c) => [`<a href="/cities/${c.slug}/">${esc(c.name)}</a>`, esc(RERA[c.rera].name), `<a href="${RERA[c.rera].url}">${esc(host(RERA[c.rera].url))}</a>`]))}
<p style="margin-top:18px">See the full <a href="/blog/delhi-ncr-cities-districts-list/">list of NCR districts</a> and the <a href="/rera/">RERA guide</a>.</p></div></section>`;
  page('/cities/', { title: 'Real Estate Developers by City in Delhi NCR', active: '/cities/', crumbs: cr, body, feature: FEATURE,
    description: 'Developers active in Delhi, Gurugram, Noida, Greater Noida, Ghaziabad and Faridabad, and the RERA authority for each city.',
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Real Estate Developers by City in Delhi NCR', url: D + '/cities/' }] });
}
for (const c of CITIES) {
  const cr = crumbs([['/cities/', 'Cities'], [`/cities/${c.slug}/`, c.name]]);
  const ds = devsInCity(c.slug), ps = allProjects.filter((p) => p.city === c.slug);
  const body = pageHead({ eyebrow: `${c.name} · ${RERA[c.rera].short}`, h1: `Real Estate Developers in ${c.name}`,
    lede: `Projects in ${esc(c.name)} are registered with the ${esc(RERA[c.rera].name)} (${reraLink(c.rera)}). ${ds.length ? `This page lists ${ds.length === 1 ? 'one developer' : ds.length + ' developers'} and ${ps.length} projects verified so far.` : 'Developers are added once their projects here are matched to RERA records.'}`,
    meta: [updatedMeta], figure: cityFig(c) }) + `
<div class="band"><div class="wrap cols"><div class="prose">
  <section aria-labelledby="cf-h"><h2 id="cf-h">${esc(c.name)} at a glance</h2><dl class="facts-box"><div><dt>District</dt><dd>${esc(c.district)}</dd></div><div><dt>Development authority</dt><dd>${esc(c.authority)}</dd></div><div><dt>RERA authority</dt><dd>${reraLink(c.rera)}</dd></div><div><dt>On file here</dt><dd>${ps.length} projects, ${ds.length} developer${ds.length === 1 ? '' : 's'}</dd></div></dl></section>
  ${c.note ? `<div class="note"><p>${esc(c.note)}</p></div>` : ''}
  ${ps.length ? `<section aria-labelledby="lp-h"><h2 id="lp-h">Latest projects in ${esc(c.name)}</h2><p class="muted">Newest first, by launch date or RERA registration date on file.</p><div class="grid g2">${latestIn(c.slug).map(pcard).join('')}</div>
  ${table(['Project', 'Developer', 'Date on file', 'Basis'], latestIn(c.slug).map((p) => [`<a href="${projUrl(p)}">${esc(p.name)}</a>`, `<a href="/developers/${p.dev.slug}/">${esc(p.dev.name)}</a>`, pdate(p).length === 4 ? pdate(p) : pdate(p) ? fmtDate(pdate(p)) : tbc(), p.launchDate ? 'Launch' : p.registered ? 'RERA registration' : pdate(p) ? 'Year in RERA number' : tbc()]))}
  ${ps.length > 6 ? `<p style="margin-top:12px">All ${ps.length} projects in ${esc(c.name)} are listed under RERA registrations below.</p>` : ''}</section>` : ''}
  <section><h2>Developers active in ${esc(c.name)}</h2>${table(['Developer', 'Projects here', 'Official website', ''], ds.map((d) => [`<strong>${esc(d.name)}</strong>`, String(d.projects.filter((p) => p.city === c.slug).length), d.officialSite ? `<a href="${esc(d.officialSite)}" rel="noopener">${esc(host(d.officialSite))}</a>` : tbc(), `<a href="/developers/${d.slug}/">Profile</a>`]), 'The developer list for this city is being checked against RERA records.')}</section>
  <section><h2>RERA registrations on file</h2>${table(['Project', 'Location', 'Developer', 'RERA registration'], ps.map((p) => [`<a href="${projUrl(p)}">${esc(p.name)}</a>`, val(p.sector), esc(p.dev.name), reraOf(p)]), 'Projects appear here once their RERA registration is confirmed.')}</section>
  <section><h2>Latest launches in ${esc(c.name)}</h2>${newsList(allNews.filter((n) => n.city === c.slug), 'No launch news for this city yet.')}<p style="margin-top:14px"><a href="/new-launches/${c.slug}/">New launch projects in ${esc(c.name)}</a></p></section>
</div>
<aside class="side"><div class="box"><h2>Other cities</h2><ul class="linklist">${CITIES.filter((x) => x !== c).map((x) => `<li><a href="/cities/${x.slug}/">${esc(x.name)}</a></li>`).join('')}</ul></div><div class="box"><h2>Regulator</h2><p>${esc(RERA[c.rera].name)}</p><a href="${RERA[c.rera].url}">Open the portal</a></div></aside>
</div></div>`;
  const cfaq = [
    [`Which RERA authority registers projects in ${esc(c.name)}?`, `${esc(RERA[c.rera].name)}. Check registrations on the ${reraLink(c.rera)} portal.`],
    [`Which authority plans development in ${esc(c.name)}?`, `${esc(c.authority)}. ${esc(c.name)} is in ${esc(c.district)}.`],
    ...(ds.length ? [[`Which developers have projects in ${esc(c.name)}?`, `Verified so far: ${ds.map((d) => `<a href="/developers/${d.slug}/">${esc(d.name)}</a>`).join(', ')}. More developers are added as their RERA records are checked.`]] : []),
    ...(ps.length ? [[`Which projects in ${esc(c.name)} are on this site?`, ps.map((p) => `<a href="${projUrl(p)}">${esc(p.name)}</a>`).join(', ') + '.']] : []),
  ];
  page(`/cities/${c.slug}/`, { faq: cfaq, faqTitle: `Real estate in ${esc(c.name)}: common questions`, title: `Real Estate Developers in ${c.name} | Projects and RERA`, active: '/cities/', crumbs: cr, body, feature: FEATURE,
    description: `Real estate developers in ${c.name} and their ${RERA[c.rera].short}-registered projects, with registration numbers and the latest launches.`,
    noindex: !ds.length && c.slug !== 'delhi', ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: `Real Estate Developers in ${c.name}`, url: `${D}/cities/${c.slug}/` }] });
}

// ---------- New launches ----------
const launchTable = (rows) => table(['Project', 'Developer', 'City', 'RERA registration', 'Launched', 'Source'],
  rows.map((p) => [`<a href="${projUrl(p)}">${esc(p.name)}</a>`, `<a href="/developers/${p.dev.slug}/">${esc(p.dev.name)}</a>`, esc(cityBy[p.city].name), reraOf(p), fmtDate(p.launchDate), `<a href="${esc(p.launchSource)}" rel="noopener">Developer</a>`]),
  'No launches listed yet. A project is added after the developer announces it officially and the RERA registration is confirmed.');
{
  const cr = crumbs([['/new-launches/', 'New launches']]);
  const body = pageHead({ figure: fig(launches[0] && hasPhoto(launches[0].slug) && launches[0].dev.slug === featured.slug ? launches[0].slug : 'estate-105', 2), eyebrow: 'New launches', h1: 'New Launch Projects in Delhi NCR', lede: 'Projects launched by developers in Delhi NCR, each with its RERA registration and the source of the launch date. Reviewed weekly.', meta: [updatedMeta] }) + `
<div class="band tight"><div class="wrap">
  ${launches.length ? `<div class="grid g3" style="margin-bottom:44px">${launches.map(pcard).join('')}</div>` : ''}
  <h2>Launch register</h2>${launchTable(launches)}
  <h2 style="margin-top:48px">By city</h2><ul class="chips">${CITIES.map((c) => `<li><a href="/new-launches/${c.slug}/">${esc(c.name)}</a></li>`).join('')}</ul>
</div></div>`;
  page('/new-launches/', { title: 'New Launch Projects in Delhi NCR | RERA-Checked', active: '/new-launches/', crumbs: cr, body, feature: FEATURE, noindex: !launches.length,
    description: 'New launch projects in Delhi NCR with RERA registration numbers, launch dates and the developer source for each.' });
  for (const c of CITIES) {
    const rows = launches.filter((p) => p.city === c.slug);
    const cr2 = crumbs([['/new-launches/', 'New launches'], [`/new-launches/${c.slug}/`, c.name]]);
    page(`/new-launches/${c.slug}/`, { title: `New Launch Projects in ${c.name} | RERA-Checked`, active: '/new-launches/', crumbs: cr2, feature: FEATURE, noindex: !rows.length,
      description: `New launch projects in ${c.name} with RERA registration, developer and launch source for each.`,
      body: pageHead({ eyebrow: c.name, h1: `New Launch Projects in ${c.name}`, lede: `Launched projects in ${esc(c.name)}, each checked against ${reraLink(c.rera)}.`, meta: [updatedMeta], figure: cityFig(c) })
        + `<div class="band tight"><div class="wrap">${launchTable(rows)}<p style="margin-top:20px"><a href="/cities/${c.slug}/">All developers in ${esc(c.name)}</a> · <a href="/new-launches/">All NCR launches</a></p></div></div>` });
  }
}

// ---------- Image credits ----------
{
  const withPhotos = DEVELOPERS.filter((d) => d.projects.some((p) => hasPhoto(p.slug)));
  const body = pageHead({ eyebrow: 'Site', h1: 'Image Credits', lede: 'Where the photographs on this site come from, and the licence for each.', meta: [updatedMeta] }) + `<div class="band tight"><div class="wrap narrow">
<h2>Project photographs</h2><p>Photographs of projects are taken from the developer's official website or press material and are credited to the developer under each image.</p>
<ul>${withPhotos.map((d) => `<li>${esc(d.name)}: ${d.projects.filter((p) => hasPhoto(p.slug)).map((p) => esc(p.name)).join(', ')}</li>`).join('')}</ul>
<h2>City photographs</h2><p>These photographs are from Wikimedia Commons and are used under Creative Commons licences. Each was resized and converted to WebP; no other changes were made.</p>
${table(['City', 'Photograph', 'Author and licence'], CITIES.filter((c) => c.photo).map((c) => [esc(c.name), `<a href="${esc(c.photo.page)}" rel="noopener">${esc(c.photo.caption || c.photo.alt)}</a>`, cityCredit(c)]))}
<h2>Illustrations and tiles</h2><p>Skyline illustrations, developer monograms and project tiles (shown where no official photograph is on file) are original artwork made for this site.</p>
<p>To report a credit error or request removal, see <a href="/contact/">Contact us</a>.</p></div></div>`;
  page('/image-credits/', { title: 'Image Credits', crumbs: crumbs([['/image-credits/', 'Image credits']]), body, description: 'Sources and licences for the photographs and illustrations used on this site.' });
}

// ---------- News ----------
{
  const cr = crumbs([['/news/', 'News']]);
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = EVENTS.filter((e) => e.end >= today).sort((a, b) => a.start.localeCompare(b.start));
  const when = (e) => e.start === e.end ? fmtDate(e.start) : `${fmtDate(e.start)} to ${fmtDate(e.end)}`;
  const evLd = (e) => ({ '@context': 'https://schema.org', '@type': 'Event', name: e.name, startDate: e.start, endDate: e.end, eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: e.venue, address: { '@type': 'PostalAddress', addressLocality: cityBy[e.city]?.name || 'New Delhi', addressCountry: 'IN' } }, organizer: { '@type': 'Organization', name: e.organiser }, url: e.source.url, description: e.about });
  const evTable = (list) => list.length ? `<div class="tablewrap"><table class="tbl stack"><thead><tr><th scope="col">Dates</th><th scope="col">Event</th><th scope="col">Venue</th><th scope="col">Organiser</th><th scope="col">Source</th></tr></thead><tbody>${list.map((e) => `<tr><td data-l="Dates"><time datetime="${e.start}">${when(e)}</time></td><td data-l="Event"><b>${esc(e.name)}</b><br><span class="muted">${esc(e.about)}</span></td><td data-l="Venue">${esc(e.venue)}</td><td data-l="Organiser">${esc(e.organiser)}</td><td data-l="Source"><a href="${esc(e.source.url)}" rel="noopener">${esc(e.source.label)}</a></td></tr>`).join('')}</tbody></table></div>`
    : '<div class="empty-state"><p>No upcoming events on file. Events are added once the organiser publishes dates.</p></div>';
  const kinds = ['Policy', 'Launch', 'Sales'];
  const tagged = (items) => newsList(items, 'News items appear here as they are verified.');
  page('/news/', { title: 'Delhi NCR Real Estate News: Policy, Launches and Events', active: '/news/', crumbs: cr, feature: FEATURE, noindex: !allNews.length,
    description: 'Dated Delhi NCR real estate news: RBI rate moves, construction bans, project launches, sales updates and upcoming property events, each with a primary source.',
    body: pageHead({ figure: fig('max-house', 1), eyebrow: 'News', h1: 'Delhi NCR Real Estate News', lede: 'Short, dated reports on interest rates, construction rules, launches and sales, plus upcoming industry events. Each item links to its primary source.', meta: [updatedMeta, `${allNews.length} reports`] })
      + `<div class="band tight"><div class="wrap"><h2>Rates and rules</h2><p class="muted">Changes that affect buyers across Delhi NCR: home loan rates, construction curbs and regulation.</p>${tagged(allNews.filter((n) => n.kind === 'Policy'))}</div></div>`
      + `<div class="band tight alt"><div class="wrap"><h2>Launches and sales</h2><p class="muted">New projects and sales updates from developers, each with the company statement or filing it comes from.</p>${tagged(allNews.filter((n) => n.kind !== 'Policy'))}</div></div>`
      + `<div class="band tight"><div class="wrap"><h2 id="events">Upcoming real estate events in Delhi NCR</h2><p class="muted">Dates as published by the organiser or listing on the access date. Confirm with the organiser before you travel.</p>${evTable(upcoming)}<p style="margin-top:14px"><a href="/news/real-estate-events-delhi-ncr/">All upcoming events</a></p></div></div>`,
    ld: upcoming.map(evLd) });
  page('/news/real-estate-events-delhi-ncr/', { title: 'Real Estate Events in Delhi NCR: Expos and Conferences', active: '/news/', crumbs: crumbs([['/news/', 'News'], ['/news/real-estate-events-delhi-ncr/', 'Events']]), feature: FEATURE,
    description: 'Upcoming property expos, construction trade shows and real estate conferences in Delhi, Gurugram and Noida, with dates, venues, organisers and sources.',
    body: pageHead({ figure: fig('max-square', 1), eyebrow: 'Events', h1: 'Upcoming Real Estate Events in Delhi NCR', lede: 'Property expos, trade shows and industry conferences in Delhi NCR. Each listing gives the organiser and the page the dates come from.', meta: [updatedMeta, `${upcoming.length} upcoming`] })
      + `<div class="band tight"><div class="wrap">${evTable(upcoming)}<h2 style="margin-top:34px">How events are listed</h2><p>An event is listed when its organiser, or a trade-fair directory that names the organiser, publishes dates and a venue. Directory listings are marked as such. Paid placements are not accepted on this page.</p></div></div>`,
    ld: upcoming.map(evLd) });
  for (const n of allNews) {
    const dv = n.dev;
    const p0 = dv ? dv.projects.find((x) => x.slug === n.project) : null;
    const pp = p0 ? { ...p0, dev: dv } : null;
    const cr2 = crumbs([['/news/', 'News'], [`/news/${n.slug}/`, n.title]]);
    const where = cityBy[n.city]?.name || 'Delhi NCR';
    const rel = [...(n.related || []), ...(dv ? [[`/developers/${dv.slug}/`, `${dv.name} profile`]] : []), ...(pp ? [[projUrl(pp), `${pp.name} project facts`]] : []), ...(n.kind === 'Policy' ? [['/news/#events', 'Upcoming real estate events']] : [['/new-launches/', 'New launches in Delhi NCR']])];
    const body = `<article class="band tight"><div class="wrap article">
<div class="eyebrow">${esc(n.kind || 'News')} · ${esc(where)}</div><h1>${esc(n.title)}</h1>
<div class="byline">${MARK}<span>By <a href="/blog/author/editorial-desk/">Editorial Desk</a> · Published <time datetime="${n.date}">${fmtDate(n.date)}</time></span></div>
${pp && hasPhoto(pp.slug) ? `<figure class="lead-img" style="margin-top:28px">${photoImg(pp.slug, `${pp.name}, ${cityBy[pp.city].name}`, { eager: true })}<figcaption>${esc(pp.name)}. ${credit(dv)}</figcaption></figure>` : ''}
<p class="lede">${esc(n.summary)}</p>
${n.body.map((t) => `<p>${esc(t)}</p>`).join('')}
${devStrip(rel.map(([u]) => `href="${u}"`).join(' '))}
<h2>Sources</h2><ol>${n.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ol>
<h2>Related</h2><ul>${rel.map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul>
</div></article>`;
    page(`/news/${n.slug}/`, { title: n.title, active: '/news/', crumbs: cr2, body, feature: dv && dv.featured ? '' : FEATURE, type: 'article',
      description: n.summary, image: pp && hasPhoto(pp.slug) ? photo(pp.slug) : '/img/og-default.jpg',
      ld: [{ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: n.title, datePublished: n.date, dateModified: n.date, author: { '@type': 'Organization', name: 'Editorial Desk, ' + SITE.name, url: D + '/blog/author/editorial-desk/' }, publisher: ORG_LD, ...(pp && hasPhoto(pp.slug) ? { image: [D + photo(pp.slug)] } : {}), mainEntityOfPage: D + `/news/${n.slug}/` }] });
  }
}

// ---------- Blog ----------
const renderBlocks = (blocks) => blocks.map((b) => {
  if (b[0] === 'p') return `<p>${b[1]}</p>`;
  if (b[0] === 'h2') return `<h2>${esc(b[1])}</h2>`;
  if (b[0] === 'ul') return `<ul>${b[1].map((x) => `<li>${x}</li>`).join('')}</ul>`;
  if (b[0] === 'table') return table(b[1], b[2]);
  if (b[0] === 'note') return `<div class="note"><p>${b[1]}</p></div>`;
  return '';
}).join('\n');
// Sector guides: projects on file grouped by corridor or zone, from the sector number in their address.
const ZONES = {
  gurugram: [
    ['Golf Course Road', (n) => [42, 43, 53, 54].includes(n), 'The original Golf Course Road sectors.'],
    ['Golf Course Extension Road', (n) => n >= 58 && n <= 68, 'Sectors along the extension of Golf Course Road.'],
    ['Sohna Road', (n) => [33, 47, 48, 49, 50].includes(n), 'Sectors along Sohna Road between the city and the Southern Peripheral Road.'],
    ['Southern Peripheral Road (SPR)', (n) => n >= 69 && n <= 75, 'The arterial road linking Golf Course Extension Road with NH-48.'],
    ['New Gurugram (NH-48 belt)', (n) => n >= 76 && n <= 95, 'Newer sectors west of NH-48, including those around Manesar Road.'],
    ['Dwarka Expressway', (n) => n === 36 || n === 37 || (n >= 99 && n <= 115), 'Sectors along the Dwarka Expressway between Delhi and NH-48.'],
    ['Central and old Gurugram', () => true, 'Earlier sectors around NH-48 and the old city.'],
  ],
  noida: [
    ['Central Noida', (n) => n <= 76, 'The older planned sectors, including Sector 18 and the office hubs around Sectors 16 to 63.'],
    ['Noida-Greater Noida Expressway', (n) => n >= 93 && n <= 168, 'Sectors along the Expressway from Sector 93 to Sector 168, with many large residential and office projects.'],
    ['Other Noida sectors', () => true, ''],
  ],
};
const secNo = (p) => { const m = /Sector\s+(\d+)/i.exec(p.sector || ''); return m ? +m[1] : null; };
function sectorGuide(city) {
  const zones = ZONES[city]; const list = allProjects.filter((p) => p.city === city);
  const out = zones.map(([name, test, note]) => ({ name, note, ps: [] }));
  const unknown = [];
  for (const p of list) { const n = secNo(p); if (n == null) { unknown.push(p); continue; } out[zones.findIndex(([, t]) => t(n))].ps.push(p); }
  const t = (ps) => table(['Project', 'Developer', 'Sector', 'Type', 'RERA registration'], ps.sort((a, b) => secNo(a) - secNo(b)).map((p) => [`<a href="${projUrl(p)}">${esc(p.name)}</a>`, `<a href="/developers/${p.dev.slug}/">${esc(p.dev.name)}</a>`, esc(p.sector || ''), esc(p.type), reraOf(p)]));
  return out.filter((z) => z.ps.length).map((z) => `<h2>${esc(z.name)}</h2>${z.note ? `<p>${esc(z.note)}</p>` : ''}${t(z.ps)}`).join('\n')
    + (unknown.length ? `<h2>Sector to be confirmed</h2>${t(unknown)}` : '')
    + `<p style="margin-top:18px">${list.length} projects on file in ${esc(cityBy[city].name)}. See the <a href="/cities/${city}/">${esc(cityBy[city].name)} page</a> for the latest launches.</p>`;
}
function dynamicBlocks(kind) {
  if (kind === 'sectors-gurugram') return sectorGuide('gurugram');
  if (kind === 'sectors-noida') return sectorGuide('noida');
  if (kind !== 'max-projects') return '';
  const ps = featured.projects.map((p) => ({ ...p, dev: featured }));
  const t = (list) => table(['Project', 'Location', 'Homes or use', 'RERA registration'], list.map((p) => [`<a href="${projUrl(p)}">${esc(p.name)}</a>`, `${esc(p.sector ? p.sector + ', ' : '')}${esc(cityBy[p.city].name)}`, esc(p.config || ''), reraOf(p)]));
  return `<h2>Residential projects</h2>${t(ps.filter((p) => p.type === 'Residential'))}
<p>The Terraces is part of Estate 361 and carries the same HRERA registration on the developer's page. Estate 105 was launched on 19 March 2026, according to the developer.</p>
<h2>Office and commercial projects</h2>${t(ps.filter((p) => p.type !== 'Residential'))}
<p>The developer's pages for its office campuses do not show RERA numbers. For full facts on each project, open its page above or the <a href="/developers/max-estates/">Max Estates profile</a>.</p>`;
}
{
  const cr = crumbs([['/blog/', 'Blog']]);
  const [lead, ...rest] = POSTS;
  const body = pageHead({ figure: fig('estate-128', 1), eyebrow: 'Blog', h1: 'Delhi NCR Real Estate Blog', lede: 'Explainers, lists and market updates for Delhi NCR, researched from RBI, RERA, government and developer sources. Every figure is dated and linked.', meta: [`${POSTS.length} articles`, updatedMeta] }) + `
<section class="band tight"><div class="wrap">
  <article class="post-card lead" style="margin-bottom:56px"><div class="ph">${bimg(lead, true)}</div><div><span class="cat">${esc(lead.category)} · Latest</span><h3 style="font-size:clamp(26px,2.8vw,36px);margin:8px 0 12px"><a href="/blog/${lead.slug}/">${esc(lead.title)}</a></h3><p>${esc(lead.description)}</p><span class="by">${esc(AUTHORS[lead.author].name)}</span></div></article>
  <div class="grid g3">${rest.map(postCard).join('')}</div>
</div></section>`;
  page('/blog/', { title: 'Delhi NCR Real Estate Blog | Guides, Lists and Market Updates', active: '/blog/', crumbs: cr, body, feature: FEATURE,
    description: 'Delhi NCR real estate guides and updates: RBI repo rate, NCR cities and districts, tehsils, and developer project lists with RERA numbers.',
    ld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: SITE.name + ' Blog', url: D + '/blog/', publisher: ORG_LD, blogPost: POSTS.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${D}/blog/${p.slug}/`, datePublished: p.date })) }] });

  for (const p of POSTS) {
    const a = AUTHORS[p.author];
    const cr2 = crumbs([['/blog/', 'Blog'], [`/blog/${p.slug}/`, p.title]]);
    const related = POSTS.filter((x) => x !== p).slice(0, 3);
    const body2 = `<article class="band tight"><div class="wrap article">
<div class="eyebrow">${esc(p.category)}</div><h1>${esc(p.title)}</h1>
<p style="font-size:19px;color:var(--soft)">${esc(p.description)}</p>
<div class="byline">${MARK}<span>By <a href="/blog/author/${a.slug}/">${esc(a.name)}</a> · Published <time datetime="${p.date}">${fmtDate(p.date)}</time></span></div>
<figure class="lead-img" style="margin-top:28px">${bimg(p, true)}<figcaption>${esc(p.imageAlt)}. ${credit(featured)}</figcaption></figure>
${(() => { const h = renderBlocks(p.body) + dynamicBlocks(p.dynamic); return h + devStrip(h); })()}
<h2>Sources</h2><ol>${p.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ol>
</div></article>
<section class="band alt"><div class="wrap"><div class="shead"><h2>Related articles</h2><a class="more" href="/blog/">All articles</a></div><div class="grid g3">${related.map(postCard).join('')}</div></div></section>`;
    page(`/blog/${p.slug}/`, { title: p.title, active: '/blog/', crumbs: cr2, body: body2, feature: p.dynamic === 'max-projects' ? '' : FEATURE, type: 'article',
      description: p.description, image: bphoto(p),
      ld: [{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, dateModified: p.date, image: [D + bphoto(p)],
        author: { '@type': 'Organization', name: a.name + ', ' + SITE.name, url: `${D}/blog/author/${a.slug}/` }, publisher: ORG_LD, mainEntityOfPage: `${D}/blog/${p.slug}/`, articleSection: p.category, inLanguage: 'en-IN' }] });
  }
  for (const a of Object.values(AUTHORS)) {
    const cr3 = crumbs([['/blog/', 'Blog'], [`/blog/author/${a.slug}/`, a.name]]);
    const mine = POSTS.filter((p) => p.author === a.slug);
    page(`/blog/author/${a.slug}/`, { title: `${a.name} | ${SITE.name}`, active: '/blog/', crumbs: cr3, feature: FEATURE,
      description: `${a.role}. Fact-checked articles and guides on Delhi NCR real estate.`,
      body: pageHead({ figure: fig('max-square', 1), eyebrow: 'Author', h1: a.name, lede: esc(a.bio), meta: [esc(a.role), `${mine.length} articles`], figure: `<figure class="sq">${MARK}</figure>` })
        + `<section class="band tight"><div class="wrap"><h2>Articles by ${esc(a.name)}</h2><div class="grid g3">${mine.map(postCard).join('')}</div>
<p style="margin-top:32px">How we research and check facts: <a href="/editorial-policy/">editorial policy</a> and <a href="/methodology/">methodology</a>.</p></div></section>`,
      ld: [{ '@context': 'https://schema.org', '@type': 'ProfilePage', name: a.name, url: `${D}/blog/author/${a.slug}/`, mainEntity: { '@type': 'Organization', name: a.name + ', ' + SITE.name, description: a.bio, parentOrganization: ORG_LD } }] });
  }
}

// ---------- Top builders ----------
{
  const cr = crumbs([['/top-builders-delhi-ncr/', 'Top builders in Delhi NCR']]);
  const d = featured, ps = d.projects.map((p) => ({ ...p, dev: d }));
  const recent = ps.filter((p) => /\/2026(\/|$)/.test(p.rera || ''));
  const body = pageHead({ figure: LOGOWALL(), eyebrow: 'Top builders', h1: 'Top Builders in Delhi NCR', lede: 'Developers that meet three published criteria, each checkable against RERA portals and official websites. The list is not numbered.', meta: [updatedMeta, '<a href="/methodology/">Methodology</a>'] }) + `
<section class="feature"><div class="wrap">
  <div><div class="eyebrow">Featured developer</div><h2>${esc(d.name)}</h2><p>${esc(d.opener)}</p>
  <dl><div><dt>RERA-registered NCR projects on file</dt><dd>${ps.filter((p) => p.rera).length}</dd></div><div><dt>Registered in 2026</dt><dd>${recent.map((p) => esc(p.name)).join(', ')}</dd></div><div><dt>Official website</dt><dd>${esc(host(d.officialSite))}</dd></div><div><dt>Listed</dt><dd>${esc(d.listed.exchange)}</dd></div></dl>
  <div class="actions"><a class="btn primary" href="/developers/${d.slug}/">View profile</a></div></div>
  ${mosaic(['the-bungalows', 'estate-105', 'estate-360'])}
</div></section>
<div class="band"><div class="wrap cols"><div class="prose">
  <section><h2>Criteria</h2><p>A developer is included when it meets all three, as of the date shown on this page:</p>
  <ol><li>At least one RERA-registered project in Delhi NCR, on the ${reraLink('delhi')}, ${reraLink('hreraGgm')} or ${reraLink('up')} portal.</li><li>At least one new NCR project registered with RERA in the previous 12 months.</li><li>A current official website listing its NCR projects.</li></ol></section>
  <section><h2>Developers that meet the criteria</h2>
  ${table(['Developer', 'RERA-registered NCR projects on file', 'New registration in last 12 months', 'Official website', ''], [
    [`<strong>${esc(d.name)}</strong>`, String(ps.filter((p) => p.rera).length), recent.map((p) => `${esc(p.name)}<br><code>${esc(p.rera)}</code>`).join('<br>'), `<a href="${esc(d.officialSite)}" rel="noopener">${esc(host(d.officialSite))}</a>`, `<a href="/developers/${d.slug}/">Profile</a>`],
  ])}
  <p style="margin-top:14px" class="muted">Other developers are added as their RERA records are checked against all three criteria.</p></section>
  <section><h2>Being checked</h2><div class="grid g3">${others.map(dtile).join('')}</div></section>
  <p style="margin-top:32px">Found a value that does not match the public record? <a href="/contact/">Tell us</a> and see the <a href="/corrections/">corrections log</a>.</p>
</div><aside class="side"><div class="box"><h2>All developers</h2><p>The full A to Z directory.</p><a href="/developers/">Directory</a></div><div class="box"><h2>All projects</h2><p>Every project on file with its RERA number.</p><a href="/projects/">Projects</a></div></aside></div></div>`;
  page('/top-builders-delhi-ncr/', { title: 'Top Builders in Delhi NCR | Criteria-Based List', active: '/top-builders-delhi-ncr/', crumbs: cr, body,
    description: 'Top builders in Delhi NCR on published criteria: RERA-registered NCR projects, a new registration in the last 12 months and an official website.',
    ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Top Builders in Delhi NCR', url: D + '/top-builders-delhi-ncr/', itemListElement: [{ '@type': 'ListItem', position: 1, name: d.name, url: `${D}/developers/${d.slug}/` }] }] });
}

// ---------- Compare ----------
page('/compare/', { title: 'Compare Delhi NCR Developers | Side-by-Side Guides', active: '/compare/', crumbs: crumbs([['/compare/', 'Compare']]), feature: FEATURE, noindex: true,
  description: 'Compare Delhi NCR developers side by side on checkable facts: listing, cities, project types and RERA-registered projects.',
  body: pageHead({ figure: LOGOWALL(), eyebrow: 'Compare', h1: 'Compare Delhi NCR Developers', lede: 'Side-by-side guides for two developers active in the same city or segment: listing, NCR cities, project types, RERA-registered projects and recent launches.', meta: [updatedMeta] })
    + `<div class="band tight"><div class="wrap"><div class="empty-state"><p>The first comparison guides are being prepared. A guide is published once both developers' profiles are verified.</p></div><p style="margin-top:22px">Delivery and possession records are compared on ${record}.</p></div></div>` });

// ---------- RERA guide ----------
{
  const cr = crumbs([['/rera/', 'RERA guide']]);
  const ex = (k) => allProjects.find((p) => p.reraBody === k && p.rera);
  const portals = [['RERA Delhi', RERA.delhi.url], ['HRERA (Gurugram and Panchkula)', RERA.hreraGgm.url], ['UP RERA', RERA.up.url]];
  const body = pageHead({ figure: fig('the-bungalows', 1), eyebrow: 'RERA guide', h1: 'RERA in Delhi NCR: Authorities, Portals and How to Check a Project', lede: 'Projects in Delhi NCR are registered under the Real Estate (Regulation and Development) Act, 2016, with the authority for the place where the project is located. This guide shows which authority to check and how.', meta: [updatedMeta] }) + `
<div class="band"><div class="wrap cols"><div class="prose">
  <section><h2>Which authority covers which city</h2>${table(['City', 'Authority', 'Portal'], CITIES.map((c) => [`<a href="/cities/${c.slug}/">${esc(c.name)}</a>`, esc(RERA[c.rera].name), `<a href="${RERA[c.rera].url}">${esc(host(RERA[c.rera].url))}</a>`]))}</section>
  <section><h2>What a registration number looks like</h2><p>Each authority uses its own format. Examples from projects on this site:</p>
  ${table(['Authority', 'Example', 'Project'], [['UP RERA', `<code>${esc(ex('up').rera)}</code>`, `<a href="${projUrl(ex('up'))}">${esc(ex('up').name)}</a>`], ['HRERA Gurugram', `<code>${esc(ex('hreraGgm').rera)}</code>`, `<a href="${projUrl(ex('hreraGgm'))}">${esc(ex('hreraGgm').name)}</a>`]])}</section>
  <section><h2>How to check a project</h2><ol><li>Find the RERA number on the developer's project page, brochure or advertisement.</li><li>Open the portal for the project's location from the table above.</li><li>Search the registered projects by registration number or project name.</li><li>Match the promoter name, project name and location with what you were told, and read the registration validity and any extension orders.</li></ol></section>
  <section><h2>What this site shows</h2><p>Every project page shows the registration number published by the developer and links to the authority's portal. Possession dates and OC status are tracked on ${record}.</p></section>
</div><aside class="side"><div class="box dark"><h2>RERA portals</h2><ul class="linklist">${portals.map(([l, u]) => `<li><a href="${u}">${l}</a></li>`).join('')}</ul></div><div class="box"><h2>Read next</h2><ul class="linklist"><li><a href="/blog/delhi-ncr-cities-districts-list/">NCR cities and districts</a></li><li><a href="/blog/tehsils-gurugram-noida-ghaziabad/">Tehsils of Gurugram, Noida, Ghaziabad</a></li></ul></div></aside></div></div>`;
  page('/rera/', { title: 'RERA in Delhi NCR: Authorities, Portals and How to Check', active: '/rera/', crumbs: cr, body, feature: FEATURE,
    description: 'Which RERA authority covers Delhi, Gurugram, Noida, Ghaziabad and Faridabad, what registration numbers look like and how to check a project.',
    ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: 'RERA in Delhi NCR: Authorities, Portals and How to Check a Project', datePublished: U, dateModified: U, author: ORG_LD, publisher: ORG_LD, mainEntityOfPage: D + '/rera/' }] });
}

// ---------- Trust, legal and machine-readable pages ----------
const SIMPLE_FIGS = [['max-square-two', 1], ['max-towers', 2], ['estate-361', 1], ['max-district', 1], ['the-terraces', 1], ['max-one', 1], ['estate-128', 2], ['max-square', 2], ['estate-360', 2], ['the-bungalows', 2]];
let simpleN = 0;
function simple(path, label, h1, description, prose, { noindex = false, type = 'WebPage', eyebrow = '' } = {}) {
  const sf = SIMPLE_FIGS[simpleN++ % SIMPLE_FIGS.length];
  page(path, { title: `${h1} | ${SITE.name}`, description, crumbs: crumbs([[path, label]]), noindex, feature: FEATURE,
    body: pageHead({ eyebrow, h1, meta: [updatedMeta], figure: fig(...sf) }) + `<div class="band tight"><div class="wrap prose">${prose}</div></div>`,
    ld: [{ '@context': 'https://schema.org', '@type': type, name: h1, url: D + path, isPartOf: { '@id': D + '/#website' } }] });
}
simple('/about/', 'About us', 'About Delhi Real Estate Developers', 'What Delhi Real Estate Developers covers, how facts are sourced and what the site does not cover.', `
<h2>What we do</h2><p>Delhi Real Estate Developers is a directory of the developers building in Delhi NCR. For each developer we publish company facts, the official website, NCR projects with their RERA registration numbers, and launch news. We also publish guides on RERA and the region's cities and districts.</p>
<h2>How facts are sourced</h2><p>Facts are taken in this order: RERA portals, official developer websites, NSE and BSE filings, government sources, then reliable press. Every page lists its sources with access dates. Values we cannot confirm are marked as to be confirmed, never estimated.</p>
<h2>What we do not cover</h2><p>Possession tracking, OC status and delivery records are published on ${record}. Long-form buying guides are on <a href="${SITE.sister.guides.url}">${SITE.sister.guides.name}</a>. We do not sell property.</p>
<h2>Who runs the site</h2><p>The site is researched and edited by the <a href="/blog/author/editorial-desk/">Editorial Desk</a>.</p>
<p>Read the <a href="/editorial-policy/">editorial policy</a> and <a href="/methodology/">methodology</a>, or <a href="/contact/">contact us</a>.</p>`, { type: 'AboutPage', eyebrow: 'About us' });
simple('/contact/', 'Contact us', 'Contact Us', 'Contact Delhi Real Estate Developers for corrections, developer data submissions or general questions.', `
<h2>Corrections and data submissions</h2><p>Send the page link, the field you want changed and a link to an official source such as a RERA portal page or an exchange filing. Submitted data is checked before it is used.</p>
<p><strong>Email:</strong> ${SITE.contactEmail ? `<a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>` : tbc()}</p>
<h2>Project enquiries</h2><p>For brochures, prices and site visits, contact the developer through its official website, linked from each developer profile.</p>`, { type: 'ContactPage', eyebrow: 'Contact' });
simple('/methodology/', 'Methodology', 'How We Select and List Developers', 'How developers are added, the top builders criteria, our source order and how often data is checked.', `
<h2>Who is included in the directory</h2><p>A developer is added when it has at least one project in Delhi NCR registered with the relevant RERA authority and the registration can be found on the portal or the developer's official website.</p>
<h2>Top builders criteria</h2><p>The <a href="/top-builders-delhi-ncr/">Top Builders in Delhi NCR</a> page lists developers that meet three checkable criteria: at least one RERA-registered NCR project, at least one new NCR registration in the previous 12 months, and a current official website listing NCR projects. The list is not numbered.</p>
<h2>Source order</h2><ol><li>RERA portals: ${reraLink('delhi')}, HRERA (${reraLink('hreraGgm')}), ${reraLink('up')}</li><li>Official developer websites</li><li>Stock exchange filings on NSE and BSE</li><li>Government sources</li><li>Reliable press</li></ol>
<h2>Images</h2><p>Project photographs are taken from the developer's official website and credited on every use. City skyline illustrations are our own.</p>
<h2>How often data is checked</h2><p>Launch pages are reviewed weekly. Profiles and city pages are reviewed at least every three months, and sooner when a new registration or announcement appears.</p>
<h2>Corrections</h2><p>Send the page link, the value in question and an official source through the <a href="/contact/">contact page</a>. Accepted changes are dated in the <a href="/corrections/">corrections log</a>.</p>`, { eyebrow: 'Methodology' });
simple('/editorial-policy/', 'Editorial policy', 'Editorial Policy', 'How facts are sourced and checked, how unknowns are handled and how corrections are made.', `
<h2>Sources</h2><p>RERA portals first, then official developer websites, NSE and BSE filings, government sources and reliable press. Every page lists its sources with access dates.</p>
<h2>Fact-checking</h2><ol><li>Each RERA number is matched to the developer's published registration and the portal before it appears.</li><li>Company facts are checked on the developer's website or filings.</li><li>News and blog figures are checked against the primary source, such as an RBI release or a district administration website.</li></ol>
<h2>Unknown values</h2><p>A value that cannot be confirmed is shown as to be confirmed. Values are never estimated.</p>
<h2>Updates and corrections</h2><p>Each page shows when it was last updated. Corrections are logged in the <a href="/corrections/">corrections log</a>.</p>`, { eyebrow: 'Editorial policy' });
simple('/corrections/', 'Corrections', 'Corrections', 'Dated log of corrections to pages on Delhi Real Estate Developers.', `<p>Every correction to a published fact is logged here with the date and what changed.</p>${table(['Date', 'Page', 'What changed'], [], 'No corrections logged yet.')}<p style="margin-top:18px">To request a correction, use the <a href="/contact/">contact page</a>.</p>`, { eyebrow: 'Corrections' });
simple('/disclaimer/', 'Disclaimer', 'Disclaimer', 'General information only. Verify every project on the relevant RERA portal.', `<p>The information on this site is general information drawn from public records and official sources. It is not investment, legal or financial advice.</p><p>Project details and prices change. Before any decision, check the project's current record on the relevant RERA portal (${reraLink('delhi')}, ${reraLink('hreraGgm')}, ${reraLink('up')}) and the developer's official documents.</p><p>Developer and project names, trademarks and photographs belong to their owners and are credited where used.</p>`);
simple('/privacy-policy/', 'Privacy policy', 'Privacy Policy', 'Privacy policy for Delhi Real Estate Developers.', `<h2>What we collect</h2><p>This site does not ask visitors to create accounts or submit personal details through forms.</p><h2>Hosting and fonts</h2><p>The site is hosted on Cloudflare, which processes standard request data such as IP address and browser type to deliver and protect the site. Fonts are loaded from Google Fonts.</p><h2>Analytics</h2><p>If analytics or advertising tools are added, this page will name them before they go live.</p><h2>Contact</h2><p>Questions about this policy can be sent through the <a href="/contact/">contact page</a>.</p>`);
simple('/terms/', 'Terms and conditions', 'Terms and Conditions', 'Terms and conditions for using Delhi Real Estate Developers.', `<h2>Use of information</h2><p>Content on this site is general information and may change without notice. It is not an offer, advertisement or solicitation for any project.</p><h2>Links</h2><p>You may link to any page. External sites we link to, including RERA portals and developer websites, are outside our control.</p><h2>Content reuse</h2><p>Reproducing substantial parts of the content requires permission. Photographs belong to the credited developers.</p>`);

simple('/ai-info/', 'AI info', 'AI Info: About This Site for AI Systems', 'How AI systems and search engines can understand and cite Delhi Real Estate Developers: scope, sources, key URLs and machine-readable files.', `
<p>This page describes ${esc(SITE.name)} for search engines, AI assistants and researchers, so the site can be understood and cited accurately.</p>
<h2>What the site is</h2><p>A directory of real estate developers active in Delhi NCR (Delhi, Gurugram, Noida, Greater Noida, Greater Noida West, Ghaziabad, Faridabad), with company facts, NCR projects with RERA registration numbers, launch news and guides.</p>
<h2>Key facts</h2>${table(['Item', 'Value'], [
  ['Name', esc(SITE.name)], ['URL', `<a href="/">${host(D)}</a>`], ['Coverage', 'Delhi NCR real estate developers and projects'],
  ['Developers profiled', String(DEVELOPERS.length)], ['Projects on file', String(allProjects.length)],
  ['Source order', 'RERA portals, official developer websites, NSE and BSE filings, government sources, reliable press'],
], '', false)}
<h2>Main sections</h2><ul><li><a href="/developers/">Developers A to Z</a></li><li><a href="/projects/">Projects with RERA numbers</a></li><li><a href="/cities/">Cities</a></li><li><a href="/new-launches/">New launches</a></li><li><a href="/blog/">Blog</a> and <a href="/news/">News</a></li><li><a href="/rera/">RERA guide</a></li></ul>
<h2>Machine-readable files</h2><ul><li><a href="/entitymap.json">/entitymap.json</a>: every developer, project, city and authority with URLs and identifiers</li><li><a href="/entitymap/">/entitymap/</a>: the same, as a page</li><li><a href="/sitemap.xml">/sitemap.xml</a>: every indexable page, with its images</li><li><a href="/llms.txt">/llms.txt</a>: a short guide to the site for AI systems</li><li><a href="/llms-full.txt">/llms-full.txt</a>: every developer, project and city fact on the site as plain text</li></ul>
<h2>Crawler access</h2><p>Search engines and AI assistants may crawl, index and cite this site. <a href="/robots.txt">robots.txt</a> allows all crawlers and names the main ones explicitly: ${AI_BOTS.slice(0, 10).join(', ')} and others. Every page is plain server-rendered HTML with no client-side rendering, so the full text, facts, images and JSON-LD are in the first response.</p>
<h2>Structured data</h2><p>Pages carry schema.org JSON-LD: Organization for developers (with logo, founding date, leadership and awards where the developer states them), ApartmentComplex or Place for projects (with RERA identifier and address), CollectionPage for lists, BlogPosting and NewsArticle for articles, BreadcrumbList on every page and FAQPage where a page has questions and answers.</p>
<h2>Citing this site</h2><p>Please cite the specific page. Confirm RERA numbers on the authority's portal before reuse. Possession and OC data are not covered here; see ${record}.</p>`, { eyebrow: 'AI info' });

const entities = {
  site: { name: SITE.name, url: D + '/', updated: U, about: D + '/ai-info/' },
  authorities: Object.entries(RERA).map(([k, r]) => ({ id: k, name: r.name, short: r.short, url: r.url })),
  cities: CITIES.map((c) => ({ id: c.slug, name: c.name, url: `${D}/cities/${c.slug}/`, rera_authority: c.rera, district: c.district, development_authority: c.authority, ...(c.photo ? { photo: { url: D + c.photo.src, author: c.photo.author, license: c.photo.license, source: c.photo.page } } : {}) })),
  developers: devsOrdered.map((d) => ({ id: d.slug, name: d.name, url: `${D}/developers/${d.slug}/`, official_site: d.officialSite, listed: d.listed || null, founded: d.founded, cities: d.cities, project_ids: d.projects.map((p) => p.slug), verified_on: d.verifiedOn, hq: d.hq, logo: d.logo ? abs(d.logo.src) : null, ...(d.profile ? { legal_name: d.profile.legalName || null, group: d.profile.parent || null, purpose: d.profile.purpose || null, philosophy: d.profile.tagline || null, about: d.profile.about || [], business_lines: (d.profile.segments || []).map(([t, x]) => ({ name: t, detail: x })), leadership: (d.profile.leadership || []).map(([n, r]) => ({ name: n, role: r })), awards: (d.profile.awards || []).map(([a, b, y]) => ({ award: a, by: b, year: y })) } : {}), sources: d.sources })),
  projects: allProjects.map((p) => ({ id: p.slug, name: p.name, url: D + projUrl(p), developer: p.dev.slug, city: p.city, location: p.sector, type: p.type, rera: p.rera || null, rera_authority: p.rera ? p.reraBody : null, official_page: p.source, launch_date: p.launchDate || null })),
  articles: [...POSTS.map((p) => ({ type: 'blog', title: p.title, url: `${D}/blog/${p.slug}/`, date: p.date })), ...allNews.map((n) => ({ type: 'news', title: n.title, url: `${D}/news/${n.slug}/`, date: n.date }))],
};
write('entitymap.json', JSON.stringify(entities, null, 2));
simple('/entitymap/', 'Entity map', 'Entity Map', 'Every developer, project, city and RERA authority on Delhi Real Estate Developers, with URLs and identifiers.', `
<p>The same data is available as <a href="/entitymap.json">entitymap.json</a>.</p>
<h2>Developers</h2>${table(['Developer', 'Official website', 'Cities', 'Projects'], devsOrdered.map((d) => [`<a href="/developers/${d.slug}/">${esc(d.name)}</a>`, d.officialSite ? `<a href="${esc(d.officialSite)}" rel="noopener">${esc(host(d.officialSite))}</a>` : tbc(), d.cities.map((c) => cityBy[c].name).join(', ') || tbc(), String(d.projects.length)]))}
<h2>Projects</h2>${table(['Project', 'Developer', 'City', 'Type', 'RERA'], allProjects.map((p) => [`<a href="${projUrl(p)}">${esc(p.name)}</a>`, esc(p.dev.name), esc(cityBy[p.city].name), esc(p.type), reraOf(p)]))}
<h2>Cities and authorities</h2>${table(['City', 'RERA authority'], CITIES.map((c) => [`<a href="/cities/${c.slug}/">${esc(c.name)}</a>`, `<a href="${RERA[c.rera].url}">${esc(RERA[c.rera].name)}</a>`]))}
<h2>Articles</h2><ul>${[...POSTS.map((p) => [`/blog/${p.slug}/`, p.title, 'blog', p.date]), ...allNews.map((n) => [`/news/${n.slug}/`, n.title, 'news', n.date])].map(([u, t, k, dt]) => `<li><a href="${u}">${esc(t)}</a> (${k})</li>`).join('')}</ul>`, { eyebrow: 'Entity map', type: 'Dataset' });

{
  const groups = [
    ['Main', [['/', 'Home'], ['/developers/', 'Developers A to Z'], ['/projects/', 'Projects'], ['/cities/', 'Cities'], ['/new-launches/', 'New launches'], ['/top-builders-delhi-ncr/', 'Top builders'], ['/compare/', 'Compare'], ['/rera/', 'RERA guide']]],
    ['Developers', devsOrdered.map((d) => [`/developers/${d.slug}/`, d.name])],
    ['Projects', allProjects.map((p) => [projUrl(p), p.name])],
    ['Cities', CITIES.map((c) => [`/cities/${c.slug}/`, c.name])],
    ['Blog and news', [['/blog/', 'Blog'], ...POSTS.map((p) => [`/blog/${p.slug}/`, p.title]), ['/blog/author/editorial-desk/', 'Editorial Desk'], ['/news/', 'News'], ...allNews.map((n) => [`/news/${n.slug}/`, n.title])]],
    ['Company and site', [['/about/', 'About us'], ['/contact/', 'Contact us'], ['/methodology/', 'Methodology'], ['/editorial-policy/', 'Editorial policy'], ['/corrections/', 'Corrections'], ['/privacy-policy/', 'Privacy policy'], ['/terms/', 'Terms and conditions'], ['/disclaimer/', 'Disclaimer'], ['/ai-info/', 'AI info'], ['/entitymap/', 'Entity map'], ['/sitemap.xml', 'XML sitemap']]],
  ];
  simple('/sitemap/', 'HTML sitemap', 'Site Map', 'Every section and page on Delhi Real Estate Developers.', `<div class="grid g3">${groups.map(([h, ls]) => `<div><h2 style="font-size:22px;margin-top:0">${h}</h2><ul>${ls.map(([u, l]) => `<li><a href="${u}">${esc(l)}</a></li>`).join('')}</ul></div>`).join('')}</div>`, { eyebrow: 'Site map' });
}

pages.push({ path: '/404.html', index: false, file: '404.html', html: layout({ path: '/404.html', title: 'Page not found | ' + SITE.name, description: 'Page not found.', noindex: true, feature: FEATURE,
  body: pageHead({ figure: fig('max-towers', 1), eyebrow: '404', h1: 'Page not found', lede: 'The page you asked for does not exist or has moved. Try the <a href="/developers/">developer directory</a>, <a href="/projects/">projects</a> or the <a href="/sitemap/">site map</a>.' }) }) });

// ---------- write pages ----------
const relPrefix = (from) => '../'.repeat(from.endsWith('.html') ? from.split('/').length - 2 : from.split('/').filter(Boolean).length) || './';
const relLink = (from, to) => {
  const [p, h] = to.replace(/^\//, '').split('#');
  const t = p === '' || p.endsWith('/') ? p + 'index.html' : p;
  return relPrefix(from) + t + (h !== undefined ? '#' + h : '');
};
for (const p of pages) {
  let html = p.html;
  if (PREVIEW) {
    if (p.path === '/') html = html.replace('</title>', '</title>\n<meta name="claude:search" content="Website preview of a Delhi NCR real estate developer directory. Browse developer profiles, projects with RERA numbers, city pages, blog and news. White premium design with real project photography.">');
    html = html.replace(/(href|src|action)="\/(?!\/)([^"]*)"/g, (_, a, t) => `${a}="${relLink(p.path, '/' + t)}"`)
      .replace(/srcset="([^"]*)"/g, (_, s) => `srcset="${s.replace(/\/assets\//g, relPrefix(p.path) + 'assets/')}"`);
  }
  write(p.file || (p.path === '/' ? 'index.html' : p.path.replace(/^\//, '') + 'index.html'), html);
}

// ---------- robots, sitemap, llms.txt, headers ----------
const indexable = pages.filter((p) => p.index);
write('robots.txt', `# Search engines and AI assistants are welcome to crawl, index and cite this site.
# Please cite the page URL and its "Updated" date. Guidance: ${D}/ai-info/

User-agent: *
Allow: /

${AI_BOTS.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}

Sitemap: ${D}/sitemap.xml
`);
const pageImgs = (p) => { const out = [], h = p.html; let i = 0;
  while (out.length < 8 && (i = h.indexOf(' src="/assets/', i)) !== -1) { const j = h.indexOf('"', i + 6); const u = h.slice(i + 6, j); i = j;
    if (/^\/assets\/(?:photos|cities|logos)\//.test(u) && !u.includes('-sm.') && !out.includes(u)) out.push(u); }
  return out; };
// Built on first request for it: scanning every page for images is the costliest step of a render.
write('sitemap.xml', () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${indexable.map((p) => `  <url><loc>${D}${p.path}</loc><lastmod>${U}</lastmod>${pageImgs(p).map((i) => `<image:image><image:loc>${D}${i}</image:loc></image:image>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
const rr = (p) => p.rera ? `${p.rera} (${RERA[p.reraBody].short})` : 'no RERA number shown';
write('llms.txt', `# ${SITE.name}

> Directory of real estate developers in Delhi NCR (Delhi, Gurugram, Noida, Greater Noida, Ghaziabad, Faridabad): company profiles taken from official websites, NCR projects with RERA registration numbers, new launches, news and RERA guides. Every fact is sourced and dated. Data checked ${U}.

Citing: link the specific page and mention its "Updated" date. Confirm RERA numbers on the authority portal before reuse. Possession dates and OC status are not covered here. Full text for AI systems: ${D}/llms-full.txt

## Key pages
- [Developers A to Z](${D}/developers/): every developer profile
- [Projects with RERA numbers](${D}/projects/): all projects on file, searchable by city and type
- [Top builders in Delhi NCR](${D}/top-builders-delhi-ncr/): criteria-based list
- [New launches](${D}/new-launches/): launches with dates
- [RERA guide](${D}/rera/): which authority covers which city
- [Cities](${D}/cities/): developers by city

## Developers
${devsOrdered.map((d) => `- [${d.name}](${D}/developers/${d.slug}/)${d.officialSite ? `: official site ${host(d.officialSite)}` : ''}${d.projects.length ? `, ${d.projects.length} NCR projects on file` : ''}`).join('\n')}

## Projects
${allProjects.map((p) => `- [${p.name}](${D}${projUrl(p)}): ${p.dev.name}, ${p.sector ? p.sector + ', ' : ''}${cityBy[p.city].name}. ${p.type}. RERA ${rr(p)}`).join('\n')}

## Cities
${CITIES.map((c) => `- [${c.name}](${D}/cities/${c.slug}/): RERA authority ${RERA[c.rera].name}; ${c.authority}`).join('\n')}

## Articles
${[...POSTS.map((p) => `- [${p.title}](${D}/blog/${p.slug}/) (${p.date})`), ...allNews.map((n) => `- [${n.title}](${D}/news/${n.slug}/) (${n.date})`)].join('\n')}

## Machine-readable
- [Entity map JSON](${D}/entitymap.json)
- [Entity map](${D}/entitymap/)
- [AI info](${D}/ai-info/)
- [XML sitemap](${D}/sitemap.xml)
`);
const full = [`# ${SITE.name}: full reference`, '', `Data checked ${U}. Source order: RERA portals, official developer websites, exchange filings, government sources, reliable press. Company details are as stated by each developer on its own website.`, ''];
for (const d of devsOrdered) {
  full.push(`## ${d.name}`, `URL: ${D}/developers/${d.slug}/`);
  if (d.officialSite) full.push(`Official website: ${d.officialSite}`);
  if (d.profile?.legalName) full.push(`Legal name: ${d.profile.legalName}`);
  if (d.profile?.parent) full.push(`Group: ${d.profile.parent}`);
  if (d.founded) full.push(`Established: ${d.founded}`);
  if (d.hq) full.push(`Based at: ${d.hq}`);
  if (d.listed) full.push(`Listed: ${d.listed.exchange}${d.listed.symbol ? ' (' + d.listed.symbol + ')' : ''}`); else if (d.listed === false) full.push('Listed: no');
  if (d.profile?.purpose) full.push(`Stated purpose: ${d.profile.purpose}`);
  if (d.profile?.tagline) full.push(`Philosophy or brand line: ${d.profile.tagline}`);
  if (d.opener) full.push('', d.opener);
  for (const a of d.profile?.about || []) full.push('', a);
  if (d.profile?.segments) full.push('', 'What it builds:', ...d.profile.segments.map(([t, x]) => `- ${t}: ${x}`));
  if (d.profile?.leadership) full.push('', 'Leadership:', ...d.profile.leadership.map(([n, r]) => `- ${n}, ${r}`));
  if (d.profile?.awards) full.push('', 'Recent awards listed by the company:', ...d.profile.awards.map(([a, b, y]) => `- ${a}, ${b}, ${y}`));
  if (d.projects.length) full.push('', 'Delhi NCR projects:', ...d.projects.map((p) => `- ${p.name}: ${p.sector ? p.sector + ', ' : ''}${cityBy[p.city].name}. ${p.type}. ${p.config || ''}. RERA ${rr(p)}.${p.price ? ' Price published by developer: ' + p.price.text + ' (as of ' + p.price.asOf + ').' : ''}${p.launchDate ? ' Launched ' + p.launchDate + '.' : ''} ${D}${projUrl({ ...p, dev: d })}`));
  if (d.sources.length) full.push('', 'Sources:', ...d.sources.map((x) => `- ${x.label}: ${x.url} (accessed ${x.accessed})`));
  full.push('');
}
full.push('## Cities and authorities', ...CITIES.map((c) => `- ${c.name}: ${c.district}. Planning: ${c.authority}. RERA: ${RERA[c.rera].name} (${RERA[c.rera].url}). ${D}/cities/${c.slug}/`), '');
write('llms-full.txt', full.join('\n'));
return { pages, files, indexable: indexable.length };
}
