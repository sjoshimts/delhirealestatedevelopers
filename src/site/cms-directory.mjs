// Developers and Projects in the EmDash admin.
// - SEED_COLLECTIONS / seedEntries(): the admin collections and their starting content, built from data/developers.mjs.
// - mergeDirectory(): lays admin entries over the versioned data. A filled admin field wins; an empty one keeps the versioned value.
import { CITIES } from './data/cities.mjs';
import { RERA } from './data/site.mjs';

const CITY_SLUGS = CITIES.map((c) => c.slug);
const RERA_KEYS = Object.keys(RERA);
const TYPES = ['Residential', 'Commercial'];

const f = (slug, label, type, extra = {}) => ({ slug, label, type, ...extra });
const rep = (slug, label, subFields) => f(slug, label, 'repeater', { validation: { subFields } });
const sub = (slug, label, type = 'string') => ({ slug, label, type });

export const SEED_COLLECTIONS = [
  { slug: 'developers', label: 'Developers', labelSingular: 'Developer', urlPattern: '/developers/{slug}/', supports: ['drafts', 'revisions', 'search'],
    fields: [
      f('title', 'Developer name', 'string', { required: true, searchable: true }),
      f('official_site', 'Official website', 'url'),
      f('tagline', 'Brand line or philosophy, as the company states it', 'string'),
      f('legal_name', 'Legal name', 'string'),
      f('parent_group', 'Group or parent company', 'string'),
      f('founded', 'Year established', 'string'),
      f('headquarters', 'Headquarters address', 'string'),
      f('listed_on', 'Stock listing: exchanges, or "Not listed"', 'string'),
      f('stock_symbol', 'Stock symbol', 'string'),
      f('opener', 'Opening summary (2 to 3 factual sentences)', 'text', { searchable: true }),
      f('about', 'About the company (leave a blank line between paragraphs)', 'text', { searchable: true }),
      rep('business_lines', 'What it builds', [sub('title', 'Segment'), sub('detail', 'Detail', 'text')]),
      rep('leadership', 'Leadership', [sub('name', 'Name'), sub('role', 'Role')]),
      rep('milestones', 'Milestones', [sub('period', 'Year or period'), sub('event', 'What happened', 'text')]),
      rep('awards', 'Awards', [sub('award', 'Award'), sub('by', 'Given by'), sub('year', 'Year')]),
      f('cities', 'Cities active in Delhi NCR', 'multiSelect', { validation: { options: CITY_SLUGS } }),
      rep('sources', 'Sources', [sub('label', 'Label'), sub('url', 'Link', 'url'), sub('accessed', 'Checked on (YYYY-MM-DD)')]),
      f('verified_on', 'Facts checked on (YYYY-MM-DD)', 'string'),
      f('seo_title', 'SEO title (leave empty to generate, about 60 characters)', 'string'),
      f('seo_description', 'Meta description (leave empty to generate, about 155 characters)', 'text'),
      f('logo_url', 'Logo link (https). Use the logo file from the developer\'s official website. Replaces the current logo', 'url'),
      f('logo_size', 'Logo size in pixels as width x height, for example 400x160 (optional)', 'string'),
      f('hide', 'Hide this developer from the site', 'boolean'),
    ] },
  { slug: 'projects', label: 'Projects', labelSingular: 'Project', urlPattern: '/projects/{slug}/', supports: ['drafts', 'revisions', 'search'],
    fields: [
      f('title', 'Project name', 'string', { required: true, searchable: true }),
      f('developer', 'Developer slug (as in the developer\'s web address, for example dlf)', 'string', { required: true }),
      f('city', 'City', 'select', { required: true, validation: { options: CITY_SLUGS } }),
      f('sector', 'Sector or locality', 'string'),
      f('project_type', 'Project type', 'select', { required: true, validation: { options: TYPES } }),
      f('rera_number', 'RERA registration number', 'string', { searchable: true }),
      f('rera_authority', 'RERA authority (up, hreraGgm, hreraPkl or delhi)', 'select', { validation: { options: RERA_KEYS } }),
      f('rera_record_url', 'Link to the RERA record', 'url'),
      f('homes_or_use', 'Homes offered, or use for offices', 'string'),
      f('price_text', 'Starting price as published by the developer', 'string'),
      f('price_as_of', 'Price checked on (YYYY-MM-DD)', 'string'),
      f('launch_date', 'Launch date (YYYY-MM-DD)', 'string'),
      f('official_page', 'Official project page', 'url'),
      rep('details', 'More facts', [sub('label', 'Label'), sub('value', 'Value')]),
      f('checked_on', 'Checked on (YYYY-MM-DD)', 'string'),
      f('cover_image_url', 'Cover photo link (https, for example from the developer\'s website). Replaces the tile or current photo', 'url'),
      f('cover_image_alt', 'Cover photo description', 'string'),
      f('second_image_url', 'Second photo link (https, optional)', 'url'),
      f('image_credit', 'Image credit (defaults to the developer name)', 'string'),
      f('seo_title', 'SEO title (leave empty to generate, about 60 characters)', 'string'),
      f('seo_description', 'Meta description (leave empty to generate, about 155 characters)', 'text'),
      f('hide', 'Hide this project from the site', 'boolean'),
    ] },
];

// ---------- versioned data -> admin entries ----------
const pairs = (rows, a, b, c) => (rows || []).map((r) => (c ? { [a]: r[0], [b]: r[1], [c]: r[2] } : { [a]: r[0], [b]: r[1] }));
export function seedEntries(developers) {
  const devs = developers.map((d) => {
    const p = d.profile || {};
    return { id: `developer-${d.slug}`, slug: d.slug, status: 'published', data: {
      title: d.name, official_site: d.officialSite || '', tagline: p.tagline || '', legal_name: p.legalName || '', parent_group: p.parent || '',
      founded: d.founded || '', headquarters: d.hq || '', listed_on: d.listed ? d.listed.exchange : d.listed === false ? 'Not listed' : '', stock_symbol: d.listed?.symbol || '',
      opener: d.opener || '', about: (p.about || []).join('\n\n'), business_lines: pairs(p.segments, 'title', 'detail'), leadership: pairs(p.leadership, 'name', 'role'),
      milestones: pairs(p.milestones, 'period', 'event'), awards: pairs(p.awards, 'award', 'by', 'year'), cities: d.cities,
      sources: d.sources.map((s) => ({ label: s.label, url: s.url, accessed: s.accessed || '' })), verified_on: d.verifiedOn || '', seo_title: d.seoTitle || '', seo_description: d.seoDescription || '', logo_url: '', logo_size: '', hide: false } };
  });
  const projects = developers.flatMap((d) => d.projects.map((p) => ({ id: `project-${p.slug}`, slug: p.slug, status: 'published', data: {
    title: p.name, developer: d.slug, city: p.city, sector: p.sector || '', project_type: p.type, rera_number: p.rera || '', rera_authority: p.rera ? p.reraBody : '',
    rera_record_url: p.reraUrl || '', homes_or_use: p.config || '', price_text: p.price?.text || '', price_as_of: p.price?.asOf || '', launch_date: p.launchDate || '',
    official_page: p.source && !/haryanarera\.gov\.in|up-rera\.in|rera\.delhi/.test(p.source) ? p.source : '',
    details: pairs(p.extra, 'label', 'value'), checked_on: p.checked || '', seo_title: p.seoTitle || '', seo_description: p.seoDescription || '', hide: false } })));
  return { developers: devs, projects };
}

// ---------- admin entries -> site data ----------
const s = (v) => (typeof v === 'string' ? v.trim() : '');
const ymd = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(s(v)) ? s(v) : '');
const okUrl = (v) => (/^https:\/\/[^\s<>"]+$/.test(s(v)) ? s(v) : '');
const rows = (v, keys) => (Array.isArray(v) ? v.map((r) => (Array.isArray(r) ? r.map(s) : keys.map((k) => s(r?.[k])))).filter((r) => r[0] && r[1]) : []);
const slugOk = (v) => (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s(v)) ? s(v) : '');
const set = (o, k, v) => { if (v && (!Array.isArray(v) || v.length)) o[k] = v; };

export function mergeDirectory(base, devEntries = [], projEntries = []) {
  const devs = base.map((d) => ({ ...d, cities: [...d.cities], sources: [...d.sources], projects: d.projects.map((p) => ({ ...p })), profile: d.profile ? { ...d.profile } : undefined }));
  const bySlug = new Map(devs.map((d) => [d.slug, d]));
  const hidden = new Set();

  for (const e of devEntries) {
    const x = e.data || {}; const slug = slugOk(e.slug || x.slug); const name = s(x.title);
    if (!slug) continue;
    let d = bySlug.get(slug);
    if (!d) {
      if (!name) continue;
      d = { slug, name, officialSite: null, listed: null, hq: null, founded: null, opener: null, cities: [], projects: [], news: [], sources: [], verifiedOn: null, featured: false };
      devs.push(d); bySlug.set(slug, d);
    }
    if ((x.hide === true || x.hide === 1) && !d.featured) { hidden.add(slug); continue; }
    set(d, 'name', name); set(d, 'officialSite', okUrl(x.official_site)); set(d, 'founded', s(x.founded)); set(d, 'hq', s(x.headquarters)); set(d, 'opener', s(x.opener));
    const logoUrl = okUrl(x.logo_url);
    if (logoUrl) { const m = /^(\d{2,4})\s*[x×]\s*(\d{2,4})$/i.exec(s(x.logo_size)); d.logo = { src: logoUrl, w: m ? +m[1] : 400, h: m ? +m[2] : 160 }; }
    set(d, 'verifiedOn', ymd(x.verified_on)); set(d, 'seoTitle', s(x.seo_title)); set(d, 'seoDescription', s(x.seo_description));
    const listed = s(x.listed_on);
    if (/^not listed$/i.test(listed)) d.listed = false; else if (listed) d.listed = { exchange: listed, symbol: s(x.stock_symbol) || undefined };
    const cities = (Array.isArray(x.cities) ? x.cities : []).filter((c) => CITY_SLUGS.includes(c));
    set(d, 'cities', cities);
    const src = rows(x.sources, ['label', 'url', 'accessed']).filter((r) => okUrl(r[1])).map(([label, url, accessed]) => ({ label, url, accessed: ymd(accessed) || d.verifiedOn || undefined }));
    set(d, 'sources', src);
    const p = { ...(d.profile || {}) };
    set(p, 'tagline', s(x.tagline)); set(p, 'legalName', s(x.legal_name)); set(p, 'parent', s(x.parent_group));
    set(p, 'about', s(x.about).split(/\n\s*\n/).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean));
    set(p, 'segments', rows(x.business_lines, ['title', 'detail'])); set(p, 'leadership', rows(x.leadership, ['name', 'role']));
    set(p, 'milestones', rows(x.milestones, ['period', 'event']));
    const awards = Array.isArray(x.awards) ? x.awards.map((r) => (Array.isArray(r) ? r.map(s) : [s(r?.award), s(r?.by), s(r?.year)])).filter((r) => r[0] && r[1]) : [];
    set(p, 'awards', awards);
    if (Object.keys(p).length) d.profile = p;
  }

  for (const e of projEntries) {
    const x = e.data || {}; const slug = slugOk(e.slug || x.slug); const devSlug = slugOk(x.developer);
    const d = bySlug.get(devSlug);
    if (!slug || !d) continue;
    // A project moved to another developer is taken off the old one.
    for (const o of devs) if (o !== d) o.projects = o.projects.filter((p) => p.slug !== slug);
    let p = d.projects.find((q) => q.slug === slug);
    if (x.hide === true || x.hide === 1) { if (p) d.projects = d.projects.filter((q) => q !== p); continue; }
    const city = CITY_SLUGS.includes(s(x.city)) ? s(x.city) : p?.city;
    const type = TYPES.includes(s(x.project_type)) ? s(x.project_type) : p?.type;
    if (!p) {
      if (!s(x.title) || !city || !type || !(s(x.rera_number) || okUrl(x.official_page))) continue;
      p = { slug, name: s(x.title), city, type }; d.projects.push(p);
    }
    set(p, 'name', s(x.title)); p.city = city; p.type = type;
    set(p, 'sector', s(x.sector)); set(p, 'config', s(x.homes_or_use));
    if (s(x.rera_number)) { p.rera = s(x.rera_number); p.reraBody = RERA_KEYS.includes(s(x.rera_authority)) ? s(x.rera_authority) : p.reraBody || CITIES.find((c) => c.slug === city).rera; }
    set(p, 'reraUrl', okUrl(x.rera_record_url));
    if (s(x.price_text)) p.price = { text: s(x.price_text), asOf: ymd(x.price_as_of) || ymd(x.checked_on) || d.verifiedOn };
    set(p, 'seoTitle', s(x.seo_title)); set(p, 'seoDescription', s(x.seo_description));
    set(p, 'imageUrl', okUrl(x.cover_image_url)); set(p, 'imageAlt', s(x.cover_image_alt)); set(p, 'image2Url', okUrl(x.second_image_url)); set(p, 'imageCredit', s(x.image_credit));
    set(p, 'launchDate', ymd(x.launch_date)); set(p, 'checked', ymd(x.checked_on));
    set(p, 'extra', rows(x.details, ['label', 'value']));
    set(p, 'source', okUrl(x.official_page));
    if (!p.source) p.source = p.reraUrl || d.officialSite || RERA[p.reraBody || CITIES.find((c) => c.slug === city).rera].url;
    if (!d.cities.includes(city)) d.cities.push(city);
  }
  return devs.filter((d) => !hidden.has(d.slug));
}
