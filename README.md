# delhirealestatedevelopers.in

Delhi NCR real estate developer directory, built on [EmDash](https://github.com/emdash-cms/emdash) (Astro on Cloudflare Workers with a D1 database). Runs on the Cloudflare free plan: no R2, no paid features. Images live in `public/`, not in the EmDash media library.

Every public page is server-rendered HTML with its own H1, facts, image and JSON-LD. Blog posts, news, developers and projects are edited in the EmDash admin at `/_emdash/admin`. The versioned files in `src/site/data/` are the starting copy and the fallback: a filled admin field wins, an empty one keeps the versioned value (see `src/site/cms-directory.mjs`). City data stays in Git.

## How it fits together
- `src/site/build.mjs`: renders every page, plus robots.txt, sitemap.xml, llms.txt, llms-full.txt and entitymap.json, in memory.
- `src/site/content.mjs`: reads the `posts` and `news` collections from EmDash, renders the site and caches it until content changes. If the CMS is empty or unreachable, it falls back to `src/site/data/blog.mjs` and the news in `developers.mjs`.
- `src/pages/[...path].ts`: serves every public URL. `/x` redirects to `/x/`; unknown paths get the 404 page with status 404.
- `src/pages/robots.txt.ts`, `sitemap.xml.ts`, `sitemap-[collection].xml.ts`: replace EmDash's defaults, so AI crawlers stay allowed and there is one sitemap with image entries.
- `public/`: CSS, photos, logos, city photos. Served by Workers static assets.
- `seed/seed.json`: EmDash collections and starting content. Rebuild it with `npm run seed`.

## Cloudflare (Workers Builds, connected to this repo)
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- The first deploy creates the D1 database `delhirealestatedevelopers` and a KV namespace for sessions (both free).
- Free plan CPU is 10 ms per request. The whole site renders in about 5 ms and only once per isolate or content change; other requests are served from memory.
- First visit to `/_emdash/admin` runs setup. The first person to finish it becomes the admin, so do it straight after the first deploy, on the final domain (passkeys are tied to the hostname). Keep "sample content" selected so the blog posts and news are imported.

## Editing content
- Developers and projects: on a site set up before these sections existed, sign in as an Administrator and open `/admin-sync` once. It adds the Developers and Projects sections and fills them, in small steps, without touching entries that already exist. Edits are drafts until you press Publish. Tick "Hide" to take a developer or project off the site.
- Project photos: there is no file storage on the free plan, so photos are added by link. In Projects, paste an https link into "Cover photo link" (and optionally "Second photo link"), add a description, then Publish. Running `/admin-sync` again adds these fields to an existing admin; it changes no entries. Projects without a photo show a branded tile, not a city photo.
- News: news items in the code (data/news.mjs) and blog posts in the code are shown alongside the admin's entries; an admin entry with the same slug wins. For market or policy news in the admin, type `none` as the developer.
- Blog and news: EmDash admin. Cover photo key is a project photo such as `estate-360-1`. Sources are a JSON list of `{ "label", "url", "accessed" }`.
- Developers and projects: `src/site/data/developers.mjs`. Fields left `null` show as "To be confirmed". Only fill a field after checking it on a RERA portal, the official site or an exchange filing, and add the source.
- Cities and authorities: `src/site/data/cities.mjs`, `src/site/data/site.mjs`.
- Photos: `public/assets/photos/{project}-{1,2}.webp` plus `-sm` 800px versions. Run the one-line update in `src/site/photo-index.mjs` when adding a project photo.
- Logos: `public/assets/logos/{developer-slug}.webp`, with the pixel size in `LOGOS` in `developers.mjs`.

## Design
Design system v7, based on the Superhuman "golden hour editorial" style from Refero Styles: warm parchment canvas, white cards, Midnight Wine (#421d24) as the single action colour, Deep Lagoon (#0c4243) for the featured band, brass details, Inter with 460-weight headlines, 16px radii, no shadows, full-bleed photography with glass cards. Logo: a line-drawn Mughal jharokha arch with a brass inner arch and three towers in the doorway; wine tile version for the favicon.

## Local commands
- `npm run dev`: EmDash dev server.
- `npm run check`: static export to `static/`, then broken links, JSON-LD validity and em dash check.
- `npm run preview`: static export with relative links, for review previews.
