# Connecting Quiq Wiki

The site serves the wiki at `/wiki` behind a login. The wiki's source is the private repo
`AkhilPamburayam/quiq-wiki`. Its content is never committed here.

## How it fits together

| Part | Where |
|---|---|
| Route and layout | `app/wiki/[[...slug]]/page.tsx`, `app/wiki/wiki.css` |
| Login (`WIKI_USER`, `WIKI_PASSWORD`) | `proxy.ts` |
| Noindex | `next.config.mjs`, `public/robots.txt` |
| Renderer | `scripts/wiki/build.mjs` |
| Placeholder when no wiki is built | `scripts/wiki/ensure.mjs` |
| Generated, gitignored | `content/wiki/pages.json`, `public/wiki/files/` |

## Run it with the wiki on your machine

1. Clone the wiki repo anywhere outside this folder.
2. In `.env.local`, set `WIKI_USER`, `WIKI_PASSWORD` and `WIKI_DIR` (full path to that clone).
3. `pnpm wiki:build`, then `pnpm dev`, and open http://localhost:3000/wiki.

To go back to the placeholder, delete `content/wiki` and `public/wiki`.

## Connect it in production (not done yet)

The recommended way is to fetch the private repo during the Vercel build:

1. Create a fine-grained GitHub token with read-only **Contents** access to the wiki repo only.
   The wiki's owner has to create it.
2. Add it to Vercel as a secret environment variable, for example `WIKI_REPO_TOKEN`,
   along with `WIKI_USER` and `WIKI_PASSWORD`.
3. Add a build step that runs before `next build`: clone the wiki with that token into a
   temporary folder, then run `node scripts/wiki/build.mjs <folder>`. Fail the build if the
   clone fails, so a placeholder is never deployed by mistake.
4. Redeploy when the wiki changes, for example with a Vercel deploy hook called from the wiki repo.

Do not work around this by committing the generated files.
