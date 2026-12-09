# delhirealestatedevelopers.in

Static, server-rendered site for Cloudflare Workers. Every page is plain HTML with its own H1, facts, image and JSON-LD schema. No client-side JavaScript.

## Cloudflare Workers Builds (connected to this repo)
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Output: `dist/` (configured in `wrangler.jsonc`)
Every push to `main` rebuilds and redeploys. Add the custom domain under Workers & Pages > delhirealestatedevelopers > Settings > Domains & Routes.

## Editing content
- `data/developers.mjs`: developers and projects. Fields left `null` show as "To be confirmed". Only fill a field after checking it on a RERA portal, the official site or an exchange filing, and add the source.
- `data/blog.mjs`: blog posts and authors.
- `data/cities.mjs`, `data/site.mjs`: cities, RERA authorities, contact email.
- `assets/photos/`: project photos (`{project}-1.webp`, `{project}-2.webp`, plus `-sm` 800px versions).
- `assets/logos/`: developer logos (`{developer-slug}.webp`). Add the pixel size to `LOGOS` in `data/developers.mjs`.

## Built-in SEO
- XML sitemap, HTML sitemap, robots.txt, llms.txt, /ai-info/, /entitymap/ and /entitymap.json are generated on every build.
- Pages without verified data are `noindex` until data is added.
