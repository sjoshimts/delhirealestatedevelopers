// Static build for delhirealestatedevelopers.in
// Usage: node build.mjs            -> dist/    (production, absolute URLs, for Cloudflare Workers)
//        node build.mjs --preview  -> preview/ (relative links so the files open anywhere)
import { mkdirSync, writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, RERA } from './data/site.mjs';
import { CITIES } from './data/cities.mjs';
import { DEVELOPERS } from './data/developers.mjs';
import { layout, crumbs, pageHead, img, table, esc, tbc, val, fmtDate } from './lib/html.mjs';
import { heroSVG, citySVG, monogramSVG, genericSVG } from './lib/art.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const PREVIEW = process.argv.includes('--preview');
const OUT = join(ROOT, PREVIEW ? 'preview' : 'dist');
rmSync(OUT, { recursive: true, force: true });

const pages = []; // { path, html, index }
function write(rel, content) {
  const f = join(OUT, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, content);
}
function page(path, opts) {
  pages.push({ path, index: !opts.noindex, html: layout({ path, ...opts }) });
}

const U = SITE.updated;
const cityBy = Object.fromEntries(CITIES.map((c) => [c.slug, c]));
const devsSorted = [...DEVELOPERS].sort((a, b) => a.name.localeCompare(b.name));
const hasData = (d) => d.projects.length > 0;
const allNews = DEVELOPERS.flatMap((d) => d.news.map((n) => ({ ...n, dev: d }))).sort((a, b) => b.date.localeCompare(a.date));
const allProjects = DEVELOPERS.flatMap((d) => d.projects.map((p) => ({ ...p, dev: d })));
const launches = allProjects.filter((p) => p.launchDate);
const devsInCity = (slug) => DEVELOPERS.filter((d) => d.cities.includes(slug));
const reraLink = (key) => `<a href="${RERA[key].url}">${esc(RERA[key].short)}</a>`;
const record = `<a href="${SITE.sister.record.url}">${SITE.sister.record.name}</a>`;
const guides = `<a href="${SITE.sister.guides.url}">${SITE.sister.guides.name}</a>`;
const updatedMeta = `Last updated ${fmtDate(U)}`;

// ---------- images ----------
write('img/hero-delhi-ncr.svg', heroSVG());
write('img/og-default.svg', heroSVG());
for (const c of CITIES) write(`img/cities/${c.slug}.svg`, citySVG(c));
for (const d of DEVELOPERS) write(`img/developers/${d.slug}.svg`, monogramSVG(d));
const SECTION_ART = {
  directory: [210, 'Illustration of residential towers for the developer directory'],
  launches: [24, 'Illustration of new towers under construction across a city skyline'],
  news: [220, 'Illustration of a city skyline for developer news'],
  top: [8, 'Illustration of a tall tower group for the top builders list'],
  compare: [260, 'Illustration of two tower groups side by side'],
  about: [30, 'Illustration of the Delhi NCR skyline'],
};
for (const [k, [hue, alt]] of Object.entries(SECTION_ART)) write(`img/section-${k}.svg`, citySVG({ slug: 'sec-' + k, name: alt, hue }).replace(`Illustrated skyline for ${alt}`, alt));
const sectionFig = (k) => `<figure>${img(`/img/section-${k}.svg`, SECTION_ART[k][1], 800, 420, '', true)}</figure>`;
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><rect width="34" height="34" rx="7" fill="#a3472c"/><rect x="7" y="13" width="6" height="14" fill="#fff"/><rect x="15" y="7" width="6" height="20" fill="#fff"/><rect x="23" y="16" width="5" height="11" fill="#fff" opacity=".75"/><rect x="5" y="27" width="24" height="2" fill="#fff"/></svg>`);
copyFileSync(join(ROOT, 'assets/site.css'), (mkdirSync(join(OUT, 'assets'), { recursive: true }), join(OUT, 'assets/site.css')));

// ---------- shared blocks ----------
const devCard = (d) => `<div class="card dev">${img(`/img/developers/${d.slug}.svg`, `${d.name} monogram`, 56, 56)}<div class="body"><h3><a href="/developers/${d.slug}/">${esc(d.name)}</a></h3><p>${hasData(d) ? `${d.projects.length} NCR projects on file` : 'Profile in verification'}</p></div></div>`;
const cityCard = (c) => {
  const n = devsInCity(c.slug).length;
  return `<div class="card">${img(`/img/cities/${c.slug}.svg`, `Illustrated skyline for ${c.name}`, 800, 420)}<div class="body"><h3><a href="/cities/${c.slug}/">${esc(c.name)}</a></h3><p>Regulator: ${esc(RERA[c.rera].short)}. ${n ? `${n} developers covered.` : 'Developer list in verification.'}</p></div></div>`;
};
const newsList = (items, emptyText) => items.length
  ? `<ul class="linklist">${items.map((n) => `<li><a href="/news/${n.slug}/">${esc(n.title)}</a><span class="meta" style="margin:0"><time datetime="${n.date}">${fmtDate(n.date)}</time></span></li>`).join('')}</ul>`
  : `<div class="empty-state"><p>${emptyText}</p></div>`;
const sourcesBlock = (sources) => sources.length
  ? `<ol>${sources.map((s) => `<li><a href="${esc(s.url)}">${esc(s.label)}</a>, accessed ${fmtDate(s.accessed)}</li>`).join('')}</ol>`
  : `<p>Sources are listed here with access dates once the facts on this page are confirmed. Primary references: ${reraLink('delhi')}, ${reraLink('hreraGgm')}, ${reraLink('up')}.</p>`;

// ---------- Home ----------
{
  const cr = null;
  const body = `
<section class="hero" aria-labelledby="h1">
  <div class="wrap hero-grid">
    <div>
    <h1 id="h1">Real Estate Developers in Delhi NCR</h1>
    <p class="lede">Who builds in Delhi, Gurugram, Noida, Greater Noida, Ghaziabad and Faridabad, what they have registered with RERA, and what they are launching. Every fact on this site is taken from a RERA portal or an official source and dated.</p>
    <div class="hero-actions"><a class="btn primary" href="/developers/">Browse developers A to Z</a><a class="btn ghost" href="/new-launches/">See new launches</a></div>
    </div>
    <div class="regs"><h2>Who registers projects where</h2><ul>
      <li><a href="${RERA.delhi.url}">${esc(RERA.delhi.short)}</a><span>Delhi</span></li>
      <li><a href="${RERA.hreraGgm.url}">${esc(RERA.hreraGgm.short)}</a><span>Gurugram</span></li>
      <li><a href="${RERA.hreraPkl.url}">${esc(RERA.hreraPkl.short)}</a><span>Faridabad and the rest of Haryana</span></li>
      <li><a href="${RERA.up.url}">${esc(RERA.up.short)}</a><span>Noida, Greater Noida, Greater Noida West, Ghaziabad</span></li>
    </ul></div>
  </div>
  <figure class="pano">${img('/img/hero-delhi-ncr.svg', 'Illustrated Delhi NCR skyline with an older domed monument, residential towers and an elevated metro line', 1600, 520, '', true)}</figure>
  <nav class="citybar" aria-label="Cities"><ul>${CITIES.map((c) => `<li><a href="/cities/${c.slug}/">${esc(c.name)}<span>${esc(RERA[c.rera].short)}</span></a></li>`).join('')}</ul></nav>
</section>

<section class="band" aria-labelledby="dev-h">
  <div class="wrap">
    <div class="shead"><div><h2 id="dev-h">Developers we cover</h2><p>Profiles share one template: company facts, NCR projects with RERA links, and recent news.</p></div><a class="more" href="/developers/">All developers</a></div>
    <div class="grid g4">${devsSorted.map(devCard).join('')}</div>
  </div>
</section>

<section class="band alt" aria-labelledby="city-h">
  <div class="wrap">
    <div class="shead"><div><h2 id="city-h">Developers by city</h2><p>Each city page names the RERA authority that registers projects there.</p></div><a class="more" href="/cities/">All cities</a></div>
    <div class="grid g3">${CITIES.filter((c) => c.priority === 1).map(cityCard).join('')}</div>
  </div>
</section>

<section class="band" aria-labelledby="news-h">
  <div class="wrap cols">
    <div>
      <div class="shead"><h2 id="news-h">Latest launch news</h2><a class="more" href="/news/">All news</a></div>
      ${newsList(allNews.slice(0, 8), 'The first news items are being fact-checked. Each item will carry its date and a link to its primary source.')}
    </div>
    <aside class="side">
      <div class="box"><h2>Top builders in Delhi NCR</h2><p>A list built on published, checkable criteria, not opinion.</p><a href="/top-builders-delhi-ncr/">See the criteria and list</a></div>
      <div class="box"><h2>Compare two developers</h2><p>Side-by-side facts for developers active in the same city.</p><a href="/compare/">Comparison guides</a></div>
      <div class="box"><h2>How we check facts</h2><p>RERA portals first, then official developer sites, exchange filings, government sources and reliable press.</p><a href="/editorial-policy/">Editorial policy</a></div>
    </aside>
  </div>
</section>`;
  page('/', {
    title: 'Real Estate Developers in Delhi NCR | Projects and Launches',
    description: 'Directory of real estate developers in Delhi NCR with RERA-linked project lists, city pages for Delhi, Gurugram and Noida, and dated launch news.',
    body, cr,
    ld: [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.domain + '/' },
      { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.domain + '/', logo: SITE.domain + '/favicon.svg' },
    ],
    image: '/img/hero-delhi-ncr.svg',
  });
}

// ---------- Developers directory ----------
{
  const cr = crumbs([['/developers/', 'Developers']]);
  const letters = [...new Set(devsSorted.map((d) => d.name[0].toUpperCase()))];
  const az = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => (letters.includes(l) ? `<li><a href="#l-${l}">${l}</a></li>` : `<li><span aria-hidden="true">${l}</span></li>`)).join('');
  const groups = letters.map((l) => {
    const ds = devsSorted.filter((d) => d.name[0].toUpperCase() === l);
    return `<h2 class="letter" id="l-${l}">${l}</h2>` + table(['Developer', 'NCR cities active', 'Projects on this site', 'Profile'],
      ds.map((d) => [`<strong>${esc(d.name)}</strong>`, d.cities.length ? d.cities.map((c) => `<a href="/cities/${c}/">${esc(cityBy[c].name)}</a>`).join(', ') : tbc(), d.projects.length ? String(d.projects.length) : tbc('In verification'), `<a href="/developers/${d.slug}/">View profile</a>`]), '');
  }).join('');
  const body = pageHead({
    h1: 'Real Estate Developers in Delhi NCR: A to Z Directory',
    lede: `${DEVELOPERS.length} developers are covered so far. Each profile lists the developer's NCR projects with links to their RERA registration. More developers are added as their records are checked.`,
    meta: [updatedMeta, `<a href="/methodology/">How developers are added</a>`],
    figure: sectionFig('directory'),
  }) + `
<div class="band"><div class="wrap">
  <nav aria-label="A to Z"><ul class="az">${az}</ul></nav>
  <h2>Filter by city</h2>
  <ul class="chips" style="margin-bottom:12px">${CITIES.map((c) => `<li><a href="/cities/${c.slug}/">${esc(c.name)}</a></li>`).join('')}</ul>
  ${groups}
</div></div>`;
  page('/developers/', {
    title: 'Real Estate Developers in Delhi NCR: A to Z List',
    description: `A to Z list of ${DEVELOPERS.length} real estate developers active in Delhi NCR, with the cities they build in and links to RERA-checked project lists.`,
    body, crumbs: cr, active: '/developers/', image: '/img/section-directory.svg',
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Real Estate Developers in Delhi NCR', url: SITE.domain + '/developers/',
      mainEntity: { '@type': 'ItemList', itemListElement: devsSorted.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: `${SITE.domain}/developers/${d.slug}/` })) } }],
  });
}

// ---------- Developer profiles ----------
for (const d of DEVELOPERS) {
  const cr = crumbs([['/developers/', 'Developers'], [`/developers/${d.slug}/`, d.name]]);
  const listed = d.listed === null ? tbc() : d.listed === false ? 'Not listed' : `${esc(d.listed.exchange)}: ${esc(d.listed.symbol)}`;
  const delivered = d.projects.filter((p) => p.status === 'Completed').length;
  const ongoing = d.projects.filter((p) => p.status === 'Ongoing').length;
  const opener = d.opener ? esc(d.opener)
    : `This profile covers ${esc(d.name)} and its projects in Delhi NCR. Company facts and the project list are being checked against RERA records and the developer's official website, and appear here once confirmed.`;
  const projRows = d.projects.map((p) => [
    `<strong>${esc(p.name)}</strong>`, `${esc(cityBy[p.city]?.name || p.city)}${p.sector ? `, ${esc(p.sector)}` : ''}`, val(p.type),
    p.rera ? `<a href="${esc(p.reraUrl)}">${esc(p.rera)}</a>` : tbc(), val(p.status), p.slug ? `<a href="/developers/${d.slug}/${p.slug}/">Project page</a>` : '',
  ]);
  const body = `
<div class="phead"><div class="wrap phead-grid">
  <div>
    <h1>${esc(d.name)}: Projects and Profile in Delhi NCR</h1>
    <p class="lede">${opener}</p>
    <div class="meta"><span>${d.verifiedOn ? `Facts checked ${fmtDate(d.verifiedOn)}` : 'Verification in progress'}</span><span>${updatedMeta}</span></div>
  </div>
  <figure>${img(`/img/developers/${d.slug}.svg`, `${d.name} monogram`, 240, 240, '', true)}</figure>
</div></div>
<div class="band"><div class="wrap cols">
  <div class="prose">
    <section aria-labelledby="facts-h">
      <h2 id="facts-h">Key facts</h2>
      <dl class="facts">
        <div><dt>Official website</dt><dd>${d.officialSite ? `<a href="${esc(d.officialSite)}">${esc(d.officialSite.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>` : tbc()}</dd></div>
        <div><dt>Headquarters</dt><dd>${val(d.hq)}</dd></div>
        <div><dt>Listed on</dt><dd>${listed}</dd></div>
        <div><dt>NCR cities active</dt><dd>${d.cities.length ? d.cities.map((c) => `<a href="/cities/${c}/">${esc(cityBy[c].name)}</a>`).join(', ') : tbc()}</dd></div>
      </dl>
    </section>
    <section aria-labelledby="proj-h">
      <h2 id="proj-h">${esc(d.name)} projects in Delhi NCR</h2>
      ${table(['Project', 'City and sector', 'Type', 'RERA no.', 'Status per RERA', ''], projRows, 'Projects will be listed after each RERA registration is matched to the portal record.')}
    </section>
    <section aria-labelledby="del-h">
      <h2 id="del-h">Delivered and ongoing</h2>
      ${d.projects.length ? `<p>Of the ${d.projects.length} NCR projects listed above, ${delivered} are marked completed and ${ongoing} ongoing on the RERA portal.</p>` : `<p>Counts appear here once the project list is confirmed.</p>`}
      <p>For possession dates, OC status and the full delivery record, see ${record}.</p>
    </section>
    <section aria-labelledby="news-h">
      <h2 id="news-h">Recent news</h2>
      ${newsList(d.news.slice(0, 5).map((n) => n), `No news items on ${esc(d.name)} yet.`)}
    </section>
    <section aria-labelledby="src-h">
      <h2 id="src-h">Sources</h2>
      ${sourcesBlock(d.sources)}
    </section>
  </div>
  <aside class="side">
    <div class="box"><h2>Related</h2><ul class="linklist">
      <li><a href="/developers/">All developers</a></li>
      <li><a href="/compare/">Compare developers</a></li>
      <li><a href="/top-builders-delhi-ncr/">Top builders in Delhi NCR</a></li>
    </ul></div>
    <div class="box"><h2>Spotted an error?</h2><p>Send the page link and an official source.</p><a href="/contact/">Request a correction</a></div>
  </aside>
</div></div>`;
  page(`/developers/${d.slug}/`, {
    title: `${d.name} Projects in Delhi NCR | Profile`,
    description: `${d.name} in Delhi NCR: company facts, RERA-registered projects by city, and recent launch news, with sources and dates.`,
    body, crumbs: cr, active: '/developers/', noindex: !hasData(d), image: `/img/developers/${d.slug}.svg`,
    ld: [{ '@context': 'https://schema.org', '@type': 'Organization', name: d.name, ...(d.officialSite ? { url: d.officialSite } : {}) }],
  });
}

// ---------- Cities ----------
{
  const cr = crumbs([['/cities/', 'Cities']]);
  const body = pageHead({
    h1: 'Real Estate Developers by City in Delhi NCR',
    lede: 'Delhi NCR projects are registered with four RERA authorities depending on location. Each city page lists the developers and projects registered there.',
    meta: [updatedMeta], figure: sectionFig('about'),
  }) + `<div class="band"><div class="wrap">
  <div class="grid g3">${CITIES.map(cityCard).join('')}</div>
  <section style="margin-top:44px" aria-labelledby="auth-h"><h2 id="auth-h">Which RERA authority covers which city</h2>
  ${table(['City', 'RERA authority', 'Portal'], CITIES.map((c) => [`<a href="/cities/${c.slug}/">${esc(c.name)}</a>`, esc(RERA[c.rera].name), `<a href="${RERA[c.rera].url}">${esc(RERA[c.rera].url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>`]), '')}
  </section></div></div>`;
  page('/cities/', {
    title: 'Real Estate Developers by City in Delhi NCR',
    description: 'Find developers active in Delhi, Gurugram, Noida, Greater Noida, Ghaziabad and Faridabad, and which RERA authority registers projects in each city.',
    body, crumbs: cr, active: '/cities/', image: '/img/section-about.svg',
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Real Estate Developers by City in Delhi NCR', url: SITE.domain + '/cities/',
      mainEntity: { '@type': 'ItemList', itemListElement: CITIES.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${SITE.domain}/cities/${c.slug}/` })) } }],
  });
}
for (const c of CITIES) {
  const cr = crumbs([['/cities/', 'Cities'], [`/cities/${c.slug}/`, c.name]]);
  const ds = devsInCity(c.slug);
  const ps = allProjects.filter((p) => p.city === c.slug);
  const body = `
<div class="phead"><div class="wrap phead-grid">
  <div><h1>Real Estate Developers in ${esc(c.name)}</h1>
  <p class="lede">Projects in ${esc(c.name)} are registered with the ${esc(RERA[c.rera].name)} (${reraLink(c.rera)}). ${ds.length ? `This page covers ${ds.length} developers with verified projects in the city.` : 'Developers are added to this page once their projects here are matched to RERA records.'}</p>
  <div class="meta"><span>${updatedMeta}</span></div></div>
  <figure>${img(`/img/cities/${c.slug}.svg`, `Illustrated skyline for ${c.name}`, 800, 420, '', true)}</figure>
</div></div>
<div class="band"><div class="wrap cols"><div class="prose">
  ${c.note ? `<div class="note"><p>${esc(c.note)}</p></div>` : ''}
  <section aria-labelledby="d-h"><h2 id="d-h">Developers active in ${esc(c.name)}</h2>
  ${table(['Developer', 'Projects in ' + c.name, 'Profile'], ds.map((d) => [esc(d.name), String(d.projects.filter((p) => p.city === c.slug).length), `<a href="/developers/${d.slug}/">View profile</a>`]), 'The developer list for this city is being checked against RERA records.')}</section>
  <section aria-labelledby="p-h"><h2 id="p-h">Projects in ${esc(c.name)}</h2>
  ${table(['Project', 'Sector', 'Developer', 'RERA no.'], ps.map((p) => [esc(p.name), val(p.sector), `<a href="/developers/${p.dev.slug}/">${esc(p.dev.name)}</a>`, p.rera ? `<a href="${esc(p.reraUrl)}">${esc(p.rera)}</a>` : tbc()]), 'Projects appear here once their RERA registration is confirmed.')}</section>
  <section aria-labelledby="l-h"><h2 id="l-h">Latest launches in ${esc(c.name)}</h2>
  ${newsList(allNews.filter((n) => n.dev.cities.includes(c.slug)).slice(0, 5), 'No launch news for this city yet.')}
  <p><a href="/new-launches/${c.slug}/">New launch projects in ${esc(c.name)}</a></p></section>
  <section aria-labelledby="s-h"><h2 id="s-h">Sources</h2><p>Registrations: <a href="${RERA[c.rera].url}">${esc(RERA[c.rera].name)}</a>. Developer facts: each developer's official website, linked from its profile.</p>
  <p>Looking for locality buying advice? See the guides on ${guides}.</p></section>
</div>
<aside class="side"><div class="box"><h2>Other cities</h2><ul class="linklist">${CITIES.filter((x) => x !== c).map((x) => `<li><a href="/cities/${x.slug}/">${esc(x.name)}</a></li>`).join('')}</ul></div></aside>
</div></div>`;
  page(`/cities/${c.slug}/`, {
    title: `Real Estate Developers in ${c.name} | Builders and Projects`,
    description: `Developers active in ${c.name} and their ${RERA[c.rera].short}-registered projects, with registration links and the latest launches.`,
    body, crumbs: cr, active: '/cities/', noindex: !ds.length && c.slug !== 'delhi', image: `/img/cities/${c.slug}.svg`,
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: `Real Estate Developers in ${c.name}`, url: `${SITE.domain}/cities/${c.slug}/` }],
  });
}

// ---------- New launches ----------
const launchTable = (rows) => table(['Project', 'Developer', 'City', 'RERA no.', 'Announced', 'Source'],
  rows.map((p) => [esc(p.name), `<a href="/developers/${p.dev.slug}/">${esc(p.dev.name)}</a>`, esc(cityBy[p.city]?.name), p.rera ? `<a href="${esc(p.reraUrl)}">${esc(p.rera)}</a>` : tbc(), fmtDate(p.launchDate), p.launchSource ? `<a href="${esc(p.launchSource)}">Source</a>` : tbc()]),
  'No launches are listed yet. A project is added only after the developer has announced it officially and the RERA registration is confirmed.');
{
  const cr = crumbs([['/new-launches/', 'New launches']]);
  const body = pageHead({
    h1: 'New Launch Projects in Delhi NCR',
    lede: 'Projects launched or officially announced by developers in Delhi NCR, with the RERA registration and the source for each announcement. Reviewed weekly.',
    meta: [updatedMeta], figure: sectionFig('launches'),
  }) + `<div class="band"><div class="wrap">
  <h2>Filter by city</h2><ul class="chips" style="margin-bottom:28px">${CITIES.map((c) => `<li><a href="/new-launches/${c.slug}/">${esc(c.name)}</a></li>`).join('')}</ul>
  <section aria-labelledby="t-h"><h2 id="t-h">Launch register</h2>${launchTable(launches)}</section>
  <section aria-labelledby="n-h"><h2 id="n-h">Latest launch news</h2>${newsList(allNews.slice(0, 8), 'Launch news will appear here as items are published.')}</section>
</div></div>`;
  page('/new-launches/', {
    title: 'New Launch Projects in Delhi NCR | RERA-Checked',
    description: 'New launch projects in Delhi NCR from official announcements, each with its RERA registration number, city, developer and source.',
    body, crumbs: cr, active: '/new-launches/', noindex: !launches.length, image: '/img/section-launches.svg',
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'New Launch Projects in Delhi NCR', url: SITE.domain + '/new-launches/' }],
  });
  for (const c of CITIES) {
    const rows = launches.filter((p) => p.city === c.slug);
    const cr2 = crumbs([['/new-launches/', 'New launches'], [`/new-launches/${c.slug}/`, c.name]]);
    const body2 = `
<div class="phead"><div class="wrap phead-grid"><div><h1>New Launch Projects in ${esc(c.name)}</h1>
<p class="lede">Officially announced projects in ${esc(c.name)}, each checked against ${reraLink(c.rera)}.</p><div class="meta"><span>${updatedMeta}</span></div></div>
<figure>${img(`/img/cities/${c.slug}.svg`, `Illustrated skyline for ${c.name}`, 800, 420, '', true)}</figure></div></div>
<div class="band"><div class="wrap">${launchTable(rows)}<p style="margin-top:22px"><a href="/cities/${c.slug}/">All developers in ${esc(c.name)}</a> &middot; <a href="/new-launches/">All NCR launches</a></p></div></div>`;
    page(`/new-launches/${c.slug}/`, {
      title: `New Launch Projects in ${c.name} | RERA-Checked`,
      description: `New launch projects in ${c.name} with RERA registration, developer and announcement source for each.`,
      body: body2, crumbs: cr2, active: '/new-launches/', noindex: !rows.length, image: `/img/cities/${c.slug}.svg`,
    });
  }
}

// ---------- News ----------
{
  const cr = crumbs([['/news/', 'News']]);
  const body = pageHead({
    h1: 'Delhi NCR Real Estate Developer News',
    lede: 'Short, dated reports on launches, land deals, results and regulatory updates from Delhi NCR developers. Each item links to its primary source.',
    meta: [updatedMeta], figure: sectionFig('news'),
  }) + `<div class="band"><div class="wrap">${newsList(allNews, 'The first news items are being fact-checked. Each will carry a published date, a primary source link and a link to the developer profile.')}</div></div>`;
  page('/news/', {
    title: 'Delhi NCR Real Estate Developer News',
    description: 'Dated news on Delhi NCR developers: project launches, land deals, company results and RERA updates, each with a primary source.',
    body, crumbs: cr, active: '/news/', noindex: !allNews.length, image: '/img/section-news.svg',
  });
}

// ---------- Top builders ----------
{
  const cr = crumbs([['/top-builders-delhi-ncr/', 'Top builders in Delhi NCR']]);
  const body = pageHead({
    h1: 'Top Builders in Delhi NCR',
    lede: 'This list is built from published criteria that anyone can check against public records. It is not based on opinion, ratings or payment.',
    meta: [updatedMeta, '<a href="/methodology/">Full methodology</a>'], figure: sectionFig('top'),
  }) + `<div class="band"><div class="wrap cols"><div class="prose">
  <section aria-labelledby="c-h"><h2 id="c-h">Criteria</h2>
  <p>A developer qualifies when it meets all three of these as of the data date shown on this page:</p>
  <ol>
    <li>At least one RERA-registered project in Delhi NCR, checked on the ${reraLink('delhi')}, ${reraLink('hreraGgm')} or ${reraLink('up')} portal.</li>
    <li>At least one new NCR project registered with RERA in the previous 12 months.</li>
    <li>A current official website listing its NCR projects.</li>
  </ol>
  <p>Developers that meet the criteria are listed by the number of RERA-registered NCR projects, highest first. Listing on the NSE or BSE is shown for reference but does not affect the order.</p></section>
  <section aria-labelledby="l-h"><h2 id="l-h">The list</h2>
  ${table(['Developer', 'RERA-registered NCR projects', 'Registered in last 12 months', 'Listed', 'Profile'], [], 'The list is published once each value above is confirmed against the RERA portals. Data date will be shown here.')}</section>
  <p>Found a value that does not match the public record? <a href="/contact/">Tell us</a> and see the <a href="/corrections/">corrections log</a>.</p>
</div><aside class="side"><div class="box"><h2>Compare instead</h2><p>Side-by-side facts for two developers in the same city.</p><a href="/compare/">Comparison guides</a></div></aside></div></div>`;
  page('/top-builders-delhi-ncr/', {
    title: 'Top Builders in Delhi NCR | Criteria-Based List',
    description: 'Top builders in Delhi NCR ranked on published criteria: RERA-registered NCR projects and recent registrations, each value linked to its source.',
    body, crumbs: cr, active: '/top-builders-delhi-ncr/', noindex: true, image: '/img/section-top.svg',
  });
}

// ---------- Compare ----------
{
  const cr = crumbs([['/compare/', 'Compare']]);
  const body = pageHead({
    h1: 'Compare Delhi NCR Developers',
    lede: 'Factual side-by-side guides for two developers active in the same city or segment: listing status, NCR cities, project types, RERA-registered projects and recent launches.',
    meta: [updatedMeta], figure: sectionFig('compare'),
  }) + `<div class="band"><div class="wrap"><div class="empty-state"><p>The first comparison guides are in preparation. Guides are published once both developers' profiles are verified.</p></div>
  <p style="margin-top:22px">Delivery and possession records are compared on ${record}.</p></div></div>`;
  page('/compare/', {
    title: 'Compare Delhi NCR Developers | Side-by-Side Guides',
    description: 'Compare two Delhi NCR developers side by side on checkable facts: listing, cities, project types and RERA-registered projects.',
    body, crumbs: cr, active: '/compare/', noindex: true, image: '/img/section-compare.svg',
  });
}

// ---------- Trust and legal pages ----------
function simple(path, label, h1, description, prose, { noindex = false, fig = 'about' } = {}) {
  const cr = crumbs([[path, label]]);
  const body = pageHead({ h1, meta: [updatedMeta], figure: fig ? sectionFig(fig) : '' }) + `<div class="band"><div class="wrap prose">${prose}</div></div>`;
  page(path, { title: `${h1} | ${SITE.name}`, description, body, crumbs: cr, noindex });
}

simple('/methodology/', 'Methodology', 'How We Select and List Developers',
  'How developers are added to the directory, the criteria behind the top builders list, our source order and how often data is checked.', `
<h2>Who is included in the directory</h2>
<p>A developer is added when it has at least one project in Delhi NCR registered with the relevant RERA authority, and the registration can be found on the portal. Size, advertising or any relationship with this site does not affect inclusion.</p>
<h2>Top builders list criteria</h2>
<p>The <a href="/top-builders-delhi-ncr/">Top Builders in Delhi NCR</a> list uses three checkable criteria: at least one RERA-registered NCR project, at least one new NCR registration in the previous 12 months, and a current official website listing NCR projects. Qualifying developers are ordered by the count of RERA-registered NCR projects. The data date is shown on the list.</p>
<h2>Source order</h2>
<ol><li>RERA portals: ${reraLink('delhi')}, ${reraLink('hreraGgm')} and Panchkula, ${reraLink('up')}</li><li>Official developer websites</li><li>Stock exchange filings on NSE and BSE</li><li>Government sources</li><li>Reliable press</li></ol>
<p>When two sources disagree, the higher source in this list is used and the difference is noted.</p>
<h2>What we do not publish</h2>
<p>We do not estimate prices, dates, configurations or RERA numbers. If a value cannot be confirmed, the page says so. We do not publish ratings, reviews or awards unless the awarding body's own record can be linked.</p>
<h2>How often data is checked</h2>
<p>Launch pages are reviewed weekly. Developer profiles and city pages are reviewed at least every three months, and sooner when a new registration or announcement appears.</p>
<h2>Corrections</h2>
<p>Send the page link, the value in question and an official source through the <a href="/contact/">contact page</a>. Accepted changes are dated in the <a href="/corrections/">corrections log</a>.</p>`, { fig: 'top' });

simple('/about/', 'About', 'About Delhi Real Estate Developers',
  'What Delhi Real Estate Developers covers, what it leaves to other sources, and who runs it.', `
<h2>What this site covers</h2>
<p>Developer profiles, city pages, project facts and short launch news for Delhi, Gurugram, Noida, Greater Noida, Ghaziabad and Faridabad. Each fact is taken from a RERA portal or another official source and dated.</p>
<h2>What it does not cover</h2>
<p>Possession tracking, OC status and delivery records are covered on ${record}. Long-form buying guides are on ${guides}. We do not sell property or take enquiries for projects.</p>
<h2>Who runs it</h2>
<p>Publisher: ${SITE.publisher ? esc(SITE.publisher) : tbc()}</p>
<p>Read our <a href="/editorial-policy/">editorial policy</a> and <a href="/methodology/">methodology</a>, or <a href="/contact/">get in touch</a>.</p>`);

simple('/editorial-policy/', 'Editorial policy', 'Editorial Policy',
  'How facts are sourced and checked on Delhi Real Estate Developers, how unknowns are handled and how corrections are made.', `
<h2>Sources</h2>
<p>Facts are taken in this order: RERA portals, official developer websites, NSE and BSE filings, government sources, then reliable press. Every page lists its sources with access dates.</p>
<h2>Fact-checking</h2>
<ol><li>Each RERA number is matched to the portal record before it is published.</li><li>Company facts are checked on the developer's own website or filings.</li><li>News items are checked against the primary source, such as an official release or exchange filing, before publication.</li></ol>
<h2>Unknown values</h2>
<p>If a value cannot be confirmed, the page shows it as to be confirmed. Values are never estimated.</p>
<h2>Updates and corrections</h2>
<p>Each page shows when it was last updated. Corrections are dated in the <a href="/corrections/">corrections log</a>.</p>`);

simple('/corrections/', 'Corrections', 'Corrections',
  'Dated log of corrections made to pages on Delhi Real Estate Developers.',
  `<p>Every correction to a published fact is logged here with the date and what changed.</p>${table(['Date', 'Page', 'What changed'], [], 'No corrections logged yet.')}<p style="margin-top:18px">To request a correction, use the <a href="/contact/">contact page</a>.</p>`, { fig: null });

simple('/contact/', 'Contact', 'Contact',
  'Contact Delhi Real Estate Developers for corrections, developer data submissions or general questions.', `
<h2>Corrections and data submissions</h2>
<p>Send the page link, the field you want changed and a link to an official source such as a RERA portal page or exchange filing. Submitted data is checked before it is used.</p>
<p>Email: ${SITE.contactEmail ? `<a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>` : tbc()}</p>
<h2>Property enquiries</h2>
<p>We do not sell property or pass on enquiries. Contact the developer directly through its official website.</p>`, { fig: null });

simple('/disclaimer/', 'Disclaimer', 'Disclaimer',
  'Disclaimer for Delhi Real Estate Developers: general information only.', `
<p>The information on this site is general information drawn from public records and official sources. It is not investment, legal or financial advice.</p>
<p>Project details change. Before making any decision, check the project's current record on the relevant RERA portal (${reraLink('delhi')}, ${reraLink('hreraGgm')}, ${reraLink('up')}) and the developer's official documents.</p>
<p>Names and trademarks of developers and projects belong to their owners. Monograms and illustrations on this site are our own and are not developer logos.</p>`, { fig: null });

simple('/privacy-policy/', 'Privacy policy', 'Privacy Policy',
  'Privacy policy for Delhi Real Estate Developers.', `
<p>This site does not ask visitors to create accounts or submit personal details through forms.</p>
<p>The site is hosted on Cloudflare, which processes standard request data such as IP address and browser type to deliver and protect the site. Fonts are loaded from Google Fonts.</p>
<p>If analytics or other tools are added, this page will be updated to name them before they go live.</p>
<p>Questions about this policy can be sent through the <a href="/contact/">contact page</a>.</p>`, { fig: null });

simple('/terms/', 'Terms of use', 'Terms of Use',
  'Terms of use for Delhi Real Estate Developers.', `
<p>By using this site you agree that its content is general information and may change without notice.</p>
<p>You may link to any page. Reproducing substantial parts of the content requires permission.</p>
<p>We are not responsible for the content of external sites we link to, including RERA portals and developer websites.</p>`, { fig: null });

// ---------- HTML sitemap ----------
{
  const groups = [
    ['Main pages', [['/', 'Home'], ['/developers/', 'Developers A to Z'], ['/cities/', 'Cities'], ['/new-launches/', 'New launches'], ['/news/', 'News'], ['/compare/', 'Compare'], ['/top-builders-delhi-ncr/', 'Top builders in Delhi NCR']]],
    ['Developers', devsSorted.map((d) => [`/developers/${d.slug}/`, d.name])],
    ['Cities', CITIES.map((c) => [`/cities/${c.slug}/`, c.name])],
    ['About', [['/about/', 'About'], ['/methodology/', 'Methodology'], ['/editorial-policy/', 'Editorial policy'], ['/corrections/', 'Corrections'], ['/contact/', 'Contact']]],
  ];
  simple('/sitemap/', 'Site map', 'Site Map', 'All sections and pages on Delhi Real Estate Developers.',
    `<div class="grid g3">${groups.map(([h, ls]) => `<div><h2>${h}</h2><ul>${ls.map(([u, l]) => `<li><a href="${u}">${esc(l)}</a></li>`).join('')}</ul></div>`).join('')}</div>`, { fig: null });
}

// ---------- 404 ----------
pages.push({ path: '/404.html', index: false, file: '404.html', html: layout({
  path: '/404.html', title: 'Page not found | ' + SITE.name, description: 'Page not found.', noindex: true,
  body: pageHead({ h1: 'Page not found', lede: 'The page you asked for does not exist or has moved. Try the <a href="/developers/">developer directory</a> or the <a href="/cities/">city pages</a>.', figure: sectionFig('about') }),
}) });

// ---------- write pages ----------
const rel = (from, to) => {
  const depth = from === '/' || from.endsWith('.html') ? (from.match(/\//g).length - 1) : from.split('/').filter(Boolean).length;
  const up = '../'.repeat(depth) || './';
  let t = to.replace(/^\//, '');
  if (t === '' || t.endsWith('/')) t += 'index.html';
  return up + t;
};
for (const p of pages) {
  let html = p.html;
  if (PREVIEW && p.path === '/') html = html.replace('</title>', '</title>\n<meta name="claude:search" content="Website preview of a Delhi NCR real estate developer directory. Browse developer profiles, city pages, new launches and news. Sandstone red and white design with an illustrated city skyline.">');
  if (PREVIEW) html = html.replace(/(href|src)="\/(?!\/)([^"]*)"/g, (_, a, t) => `${a}="${rel(p.path, '/' + t)}"`);
  write(p.file || (p.path === '/' ? 'index.html' : p.path.replace(/^\//, '') + 'index.html'), html);
}

// ---------- robots and xml sitemap ----------
const indexable = pages.filter((p) => p.index);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /search/\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((p) => `  <url><loc>${SITE.domain}${p.path}</loc><lastmod>${U}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('_headers', `/assets/*\n  Cache-Control: public, max-age=86400\n/img/*\n  Cache-Control: public, max-age=604800\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);

console.log(`${PREVIEW ? 'preview' : 'dist'}: ${pages.length} pages, ${indexable.length} indexable`);
