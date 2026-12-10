# delhirealestatedevelopers.in

Static, server-rendered site on Cloudflare Workers static assets (free plan, no paid services). Every page is plain HTML with its own H1, facts, image and JSON-LD.

## Cloudflare Workers Builds (connected to this repo)
- Build command: `npm run build` (writes `dist/`)
- Deploy command: `npx wrangler deploy`
Every push to `main` rebuilds and redeploys.

## Layout
- `src/site/build.mjs`: renders every page plus robots.txt, sitemap.xml, llms.txt, llms-full.txt and entitymap.json.
- `scripts/static.mjs`: writes the site to a folder. `npm run check` runs the link, JSON-LD and em dash check.
- `src/site/data/`: developers and projects, blog posts and news, cities, site settings. Fields left `null` show as "To be confirmed". Only fill a field after checking it on a RERA portal, the official site or an exchange filing, and add the source.
- `public/`: CSS, photos (`assets/photos/{project}-{1,2}[-sm].webp`, listed in `src/site/photo-index.mjs`), logos (`assets/logos/`, sizes in `LOGOS`), city photos.

## Design
Design system v6, based on the "Mercury" style from Refero Styles, adapted to a light canvas: flat surfaces with hairline borders, one sandstone accent for primary actions, pill buttons and inputs, 12px cards, Archivo (expanded) headings with Inter text, onyx dark bands. Logo: an ivory Mughal arch on an onyx tile with a three-tower skyline in the doorway.
