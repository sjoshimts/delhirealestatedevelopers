import type { APIRoute } from 'astro';
import { applySeed, invalidateSchemaObjectCache, invalidateCollectionCache } from 'emdash';
import { DEVELOPERS } from '../site/data/developers.mjs';
import { SEED_COLLECTIONS, seedEntries } from '../site/cms-directory.mjs';

// One-time tool for administrators: adds the Developers and Projects sections to the admin and fills them
// with the directory as it stands in the code. Existing admin entries are never overwritten (onConflict: skip),
// so running it again only adds what is missing. Work is split into small steps to stay inside the
// Workers free plan limit on database calls per request.
export const prerender = false;
const CHUNK = 8;
const ADMIN = 50;

const page = (body: string, status = 200) => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin sync</title>
<style>body{font:16px/1.6 system-ui,sans-serif;max-width:640px;margin:48px auto;padding:0 20px;color:#292827;background:#f2f0eb}button{font:inherit;background:#421d24;color:#fff;border:0;border-radius:999px;padding:10px 22px;cursor:pointer}a{color:#421d24}</style></head><body>${body}</body></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } });

const form = (step: number, label: string, auto = false) => `<form method="post" action="/admin-sync?step=${step}" id="f"><button type="submit">${label}</button></form>${auto ? '<script>setTimeout(()=>document.getElementById("f").submit(),400)</script>' : ''}`;

function plan() {
  const { developers, projects } = seedEntries(DEVELOPERS);
  const items = [...developers.map((e) => ['developers', e] as const), ...projects.map((e) => ['projects', e] as const)];
  const chunks = [];
  for (let i = 0; i < items.length; i += CHUNK) chunks.push(items.slice(i, i + CHUNK));
  return { chunks, total: items.length };
}

const isAdmin = (locals: App.Locals) => !!locals.user && Number(locals.user.role) >= ADMIN && !!locals.emdash?.db;
const notAllowed = () => page(`<h1>Admin sync</h1><p>Sign in to the <a href="/_emdash/admin">admin</a> as an Administrator first, then open this page again.</p>`, 403);

export const GET: APIRoute = ({ locals }) => {
  if (!isAdmin(locals)) return notAllowed();
  const { chunks, total } = plan();
  return page(`<h1>Add Developers and Projects to the admin</h1>
<p>This adds two sections to the admin, Developers and Projects, and fills them with the ${total} entries now on the site. Entries that already exist in the admin are left as they are.</p>
<p>It runs in ${chunks.length + 1} short steps. Keep this tab open until it says done.</p>${form(0, 'Start')}`);
};

export const POST: APIRoute = async ({ locals, request, url }) => {
  if (!isAdmin(locals)) return notAllowed();
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return page('<p>Request refused: wrong origin.</p>', 403);
  const step = Math.max(0, parseInt(url.searchParams.get('step') || '0', 10) || 0);
  const { chunks } = plan();
  const db = locals.emdash!.db;
  try {
    if (step === 0) {
      // 'update' adds fields that are new in the code (for example photo links) to collections that already exist. It changes no entries.
      await applySeed(db, { version: '1', collections: SEED_COLLECTIONS } as never, { includeContent: false, onConflict: 'update' });
    } else {
      const chunk = chunks[step - 1];
      if (!chunk) return page('<p>Nothing left to do.</p>');
      const content: Record<string, unknown[]> = {};
      for (const [c, e] of chunk) (content[c] ||= []).push(e);
      await applySeed(db, { version: '1', collections: SEED_COLLECTIONS, content } as never, { includeContent: true, onConflict: 'skip' });
    }
    invalidateSchemaObjectCache();
    invalidateCollectionCache('developers');
    invalidateCollectionCache('projects');
  } catch (err) {
    console.error('[admin-sync] step', step, err);
    return page(`<h1>Step ${step + 1} did not finish</h1><p>${String((err as Error)?.message || err).replace(/[<>&]/g, '')}</p><p>Press the button to try this step again.</p>${form(step, 'Try again')}`, 500);
  }
  const next = step + 1;
  if (next > chunks.length) return page(`<h1>Done</h1><p>Developers and Projects are now in the admin. Edits there show on the site within a few minutes.</p><p><a href="/_emdash/admin">Open the admin</a></p>`);
  return page(`<h1>Step ${next} of ${chunks.length + 1} done</h1><p>Continuing…</p>${form(next, 'Continue', true)}`);
};
