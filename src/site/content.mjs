// Loads blog posts, news, developers and projects from EmDash, then renders the whole site in memory.
// The rendered site is memoised per isolate and rebuilt only when CMS content changes.
// If the CMS is empty or unreachable, the versioned copies in data/ are used, so the site never goes blank.
import { getEmDashCollection } from 'emdash';
import { buildSite, defaultNews } from './build.mjs';
import { ptToBlocks } from './pt.mjs';
import { POSTS, AUTHORS } from './data/blog.mjs';
import { PHOTOS } from './photo-index.mjs';
import { DEVELOPERS } from './data/developers.mjs';
import { mergeDirectory } from './cms-directory.mjs';

const okImage = (v) => { const m = /^(.+)-([12])$/.exec(v || ''); return m && PHOTOS.has(m[1]) ? v : null; };
const ymd = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : null);
const list = (v) => (Array.isArray(v) ? v.filter((s) => s && s.url && s.label) : []);
const text = (pt) => (pt || []).filter((b) => b._type === 'block').map((b) => (b.children || []).map((s) => s.text).join('')).filter(Boolean);

function mapPost(e) {
  const d = e.data || {};
  return { slug: d.slug || e.slug || e.id, title: d.title, description: d.description || '', date: ymd(d.date) || '2026-12-09',
    category: d.category || 'Guide', author: AUTHORS[d.author] ? d.author : 'editorial-desk',
    image: okImage(d.image) || 'estate-128-1', imageAlt: d.image_alt || d.title,
    body: ptToBlocks(d.content), dynamic: d.dynamic || undefined, sources: list(d.sources) };
}
function mapNews(e) {
  const d = e.data || {};
  return { slug: d.slug || e.slug || e.id, title: d.title, summary: d.summary || '', date: ymd(d.date) || '2026-12-09',
    developer: d.developer || undefined, kind: d.kind || undefined, project: d.project || undefined, city: d.city || undefined, body: text(d.content), sources: list(d.sources) };
}

// Same-day posts keep the editorial order of data/blog.mjs; new CMS posts go first.
const order = (slug) => POSTS.findIndex((p) => p.slug === slug);

let memo = { key: null, site: null };
const fetchAll = async (name) => {
  try { const r = await getEmDashCollection(name, { limit: 1000 }); return r?.error ? null : r; }
  catch { return null; }
};
// Cheap change key from ids and update times, so content is only mapped and rendered when it changes.
const stamp = (r) => (r ? (r.entries || []).map((e) => `${e.id}:${+new Date(e.data?.updatedAt || 0)}`).join(',') : 'x');

export async function loadSite() {
  const [p, n, dv, pj] = await Promise.all(['posts', 'news', 'developers', 'projects'].map(fetchAll));
  if (!p) console.error('[site] CMS posts unavailable, using versioned content');
  const key = [p, n, dv, pj].map(stamp).join('|');
  if (memo.key !== key) {
    let posts = POSTS, news = null;
    // CMS entries win by slug; versioned posts and news the CMS does not have yet are kept, so new code content goes live without a re-seed.
    if (p?.entries?.length) {
      const cms = p.entries.map(mapPost).filter((x) => x.slug && x.title);
      const have = new Set(cms.map((x) => x.slug));
      posts = [...cms, ...POSTS.filter((x) => !have.has(x.slug))].sort((a, b) => b.date.localeCompare(a.date) || order(a.slug) - order(b.slug));
    }
    if (n?.entries?.length) {
      const cms = n.entries.map(mapNews).filter((x) => x.slug && x.title);
      const have = new Set(cms.map((x) => x.slug));
      const base = new Map(defaultNews().map((x) => [x.slug, x]));
      // Keep code-only fields (kind, related) for items that were seeded into the CMS.
      const defined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
      news = [...cms.map((x) => ({ ...(base.get(x.slug) || {}), ...defined(x) })), ...[...base.values()].filter((x) => !have.has(x.slug))];
    }
    // Developers and projects edited in the admin are laid over the versioned directory.
    const developers = dv || pj ? mergeDirectory(DEVELOPERS, dv?.entries || [], pj?.entries || []) : DEVELOPERS;
    const { files } = buildSite({ posts, authors: AUTHORS, news, developers });
    memo = { key, site: files };
  }
  return memo.site;
}

const TYPES = { html: 'text/html; charset=utf-8', txt: 'text/plain; charset=utf-8', xml: 'application/xml; charset=utf-8', json: 'application/json; charset=utf-8', svg: 'image/svg+xml' };
const HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Cache-Control': 'public, max-age=300' };

// Serves one path from the rendered site: pages at /x/, files like /llms.txt, 301 for /x to /x/, else the 404 page.
export async function serve(pathname) {
  const files = await loadSite();
  // Some files (the XML sitemap) are built on first request and then kept.
  const get = (k) => { let v = files.get(k); if (typeof v === 'function') { v = v(); files.set(k, v); } return v; };
  const ext = (pathname.match(/\.([a-z]+)$/) || [])[1];
  const respond = (body, type, status = 200) => new Response(body, { status, headers: { ...HEADERS, 'Content-Type': TYPES[type] || TYPES.html } });
  if (ext && files.has(pathname) && pathname !== '/404.html') return respond(get(pathname), ext);
  if (!ext) {
    if (pathname.endsWith('/') && files.has(pathname + 'index.html')) return respond(files.get(pathname + 'index.html'), 'html');
    if (!pathname.endsWith('/') && files.has(pathname + '/index.html')) return new Response(null, { status: 301, headers: { Location: pathname + '/' } });
  }
  return respond(files.get('/404.html'), 'html', 404);
}
