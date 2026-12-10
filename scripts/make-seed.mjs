// Builds seed/seed.json for EmDash from the versioned blog posts and news.
// EmDash applies it on the first request to an empty database.
import { writeFileSync } from 'node:fs';
import { POSTS, AUTHORS } from '../src/site/data/blog.mjs';
import { DEVELOPERS } from '../src/site/data/developers.mjs';
import { SITE } from '../src/site/data/site.mjs';
import { blocksToPT } from '../src/site/pt.mjs';
import { defaultNews } from '../src/site/build.mjs';
import { SEED_COLLECTIONS, seedEntries } from '../src/site/cms-directory.mjs';

const dir = seedEntries(DEVELOPERS);

const f = (slug, label, type, extra = {}) => ({ slug, label, type, ...extra });
const seed = {
  $schema: 'https://emdashcms.com/seed.schema.json',
  version: '1',
  meta: { name: SITE.name, description: 'Blog posts, news, developers and projects for the Delhi NCR developer directory', author: SITE.name },
  settings: { title: SITE.name, tagline: 'Delhi NCR real estate developers, projects and RERA numbers' },
  collections: [
    { slug: 'posts', label: 'Blog posts', labelSingular: 'Blog post', urlPattern: '/blog/{slug}/', supports: ['drafts', 'revisions', 'preview', 'search'],
      fields: [
        f('title', 'Title', 'string', { required: true, searchable: true }),
        f('description', 'Summary (meta description and card text)', 'text', { required: true }),
        f('date', 'Published date (YYYY-MM-DD)', 'string', { required: true }),
        f('category', 'Category', 'string'),
        f('author', 'Author slug', 'string'),
        f('image', 'Cover photo key, for example estate-360-1', 'string'),
        f('image_alt', 'Cover photo description', 'string'),
        f('content', 'Content', 'portableText', { searchable: true }),
        f('dynamic', 'Generated section (max-projects or empty)', 'string'),
        f('sources', 'Sources (list of label, url, accessed)', 'json'),
      ] },
    { slug: 'news', label: 'News', labelSingular: 'News item', urlPattern: '/news/{slug}/', supports: ['drafts', 'revisions', 'preview', 'search'],
      fields: [
        f('title', 'Headline', 'string', { required: true, searchable: true }),
        f('summary', 'Summary', 'text', { required: true }),
        f('date', 'Date (YYYY-MM-DD)', 'string', { required: true }),
        f('developer', 'Developer slug (type none for market or policy news)', 'string'),
        f('kind', 'Type: Policy, Launch or Sales', 'string'),
        f('project', 'Project slug', 'string'),
        f('city', 'City slug', 'string'),
        f('content', 'Body', 'portableText', { searchable: true }),
        f('sources', 'Sources (list of label, url, accessed)', 'json'),
      ] },
    ...SEED_COLLECTIONS,
  ],
  content: {
    posts: POSTS.map((p) => ({ id: p.slug, slug: p.slug, status: 'published', data: {
      title: p.title, description: p.description, date: p.date, category: p.category, author: p.author,
      image: p.image, image_alt: p.imageAlt, content: blocksToPT(p.body), dynamic: p.dynamic || '', sources: p.sources } })),
    news: defaultNews(DEVELOPERS).map((n) => ({ id: n.slug, slug: n.slug, status: 'published', data: {
      title: n.title, summary: n.summary, date: n.date, developer: n.developer || 'none', kind: n.kind || '', project: n.project || '', city: n.city || '',
      content: blocksToPT(n.body.map((t) => ['p', t.replace(/&/g, '&amp;').replace(/</g, '&lt;')])), sources: n.sources } })),
    developers: dir.developers,
    projects: dir.projects,
  },
};
writeFileSync('seed/seed.json', JSON.stringify(seed, null, 1));
console.log(`seed: ${seed.content.posts.length} posts, ${seed.content.news.length} news, ${dir.developers.length} developers, ${dir.projects.length} projects; authors in code: ${Object.keys(AUTHORS).join(', ')}`);
