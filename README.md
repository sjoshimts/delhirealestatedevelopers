# delhirealestatedevelopers.in

Static, server-rendered site. Every page is plain HTML with its own H1, facts and an image in the initial HTML. No client-side JavaScript.

## Build and deploy (Cloudflare Workers)
1. Install Node 18+.
2. `npm run build` writes the site to `dist/`.
3. `npx wrangler login` once, then `npm run deploy`.
4. In Cloudflare: Workers & Pages > delhirealestatedevelopers > Settings > Domains & Routes > add `delhirealestatedevelopers.in`.

`npm run preview` writes `preview/` with relative links, for opening the files directly.

## Adding facts
All content comes from `data/`:
- `data/developers.mjs`: one entry per developer. Fields left `null` show as "To be confirmed". Fill a field only after checking it on the RERA portal, the official site or an exchange filing, and add the source to `sources`.
- `data/cities.mjs`: cities and their RERA authority.
- `data/site.mjs`: contact email and publisher (both empty until confirmed).

## Indexing rules built in
- A developer profile is `noindex` until it has at least one verified project.
- City pages (except Delhi), launch pages, news hub, compare hub and the top builders list stay `noindex` until they have real entries.
- `sitemap.xml` lists only indexable pages and rebuilds on every build.
