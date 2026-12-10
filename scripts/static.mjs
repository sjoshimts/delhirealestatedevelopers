// Writes the whole site as static files, for local checks and the review preview.
// Usage: node scripts/static.mjs [--preview] [outDir]
import { mkdirSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildSite } from '../src/site/build.mjs';

const preview = process.argv.includes('--preview');
const out = process.argv.filter((a) => !a.startsWith('--'))[2] || (preview ? 'preview' : 'static');
rmSync(out, { recursive: true, force: true });
cpSync('public', out, { recursive: true });
const { pages, files, indexable } = buildSite({ preview });
for (const [rel, body] of files) {
  const f = join(out, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, typeof body === 'function' ? body() : body);
}
console.log(`${out}: ${pages.length} pages, ${indexable} indexable, ${files.size} files`);
