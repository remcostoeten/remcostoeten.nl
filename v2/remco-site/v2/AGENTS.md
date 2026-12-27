# remcostoeten.nl

## Goal

Build a fast, accessible, search-discoverable website for Remco Stoeten,
a Dutch frontend developer and software engineer.

## SEO

- Create useful pages about real experience and projects.
- Support relevant searches naturally; never keyword-stuff or invent claims.
- Use semantic HTML, unique metadata, canonicals, and internal links.
- Preserve existing URLs or add permanent redirects.
- Keep the sitemap and structured data accurate.
- Never promise search rankings.

## Stack

- Next.js 16 App Router, React 19, TypeScript, Bun, Tailwind 4, Oxlint, Oxfmt.
- `next.config.ts` enables `cacheComponents`, `partialPrefetching`,
  `reactCompiler` and the Rust React Compiler in Turbopack.
- Class names go through `cn` from the `cn` package (`src/core/utils/cn.ts`).
- Old URLs are kept with permanent redirects in `next.config.ts`.

## Layout

- `src/app`: routes. Home, about, blog (MDX in `content/blog`), tools,
  packages, components showcases, prototypes, legal pages, RSS, sitemap, OG.
- `src/core/components/<feature>`: split into `components`, `data`, `hooks`,
  `utils` and `styles` folders.
- `src/core/services`: GitHub, Spotify and weather fetchers, edge cache.
- `src/core/seo`: metadata and structured data helpers.
- `src/v1` and `src/app/v1`: the previous site, kept at `/v1`.
- `worker` and `cloudflare.config.ts`: the vinext Cloudflare Worker.
- `tests`: Playwright e2e specs, mirroring `src/app` and `src/core`.
- `plans`: animation audit plans and their status.

## Checks

- `bun run lint`, `bun run typecheck`, `bun run format:check`.
- `bun run build` for Next, `bun run build:vinext` for the Worker.
- `bun run smoke` serves the built Worker and requests the home page, every
  published post, the topics, the feed and the sitemap. With `SMOKE_ORIGIN`
  set it checks that origin instead.
- `bun run test:e2e` builds and runs the whole Playwright suite. Run single
  specs with `--workers=1` instead, and only when asked.

## Deploys

- The v2 site runs on the Cloudflare Worker `remcostoeten-nl-v2`
  through vinext and the `cf` CLI. Secrets: `GITHUB_TOKEN`, `DATABASE_URL`,
  `FAVORITE_SECRET` and the Spotify client id, secret and refresh token.
- `.github/workflows/v2.yml` lints, typechecks, builds and smoke tests the
  Worker on every pull request that touches this folder, and deploys it on a
  push to `v2-site`. It needs the `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` repository secrets. The `V2_WORKER_URL` repository
  variable turns on a smoke test of the live Worker after a deploy.
- A Worker has no disk and may not compile code from strings, so the vinext
  build bundles the posts: `vite.config.mts` swaps `post-files` and
  `post-content` for their `.vite` variants, and `vite/blog-posts.ts`
  compiles the MDX at build time.
- `https://www.remcostoeten.com` is the one canonical origin. `worker/index.ts`
  redirects `.nl`, the `.com` apex and plain `http` to it with path and query.
  A `next.config.ts` host redirect drops the query string under vinext.
- This Worker serves production for remcostoeten.com and .nl, so a push to
  `v2-site` goes live. Don't deploy, attach domains or change secrets without
  approval.

## Performance

- Prefer Server Components and small client boundaries.
- Keep the hero and likely LCP element in initial HTML.
- Don't block the page on Spotify or GitHub.
- Render trusted local MDX and syntax highlighting on the server.
- Measure performance before and after changes.
- Experimental features are welcome when justified and measured.
- Document experimental flags, risks, and rollback.

## Not built yet

Custom analytics and a protected Better Auth/Postgres admin. There is no
admin database in v2. Only the favorite votes of the component walls are
stored, one per entry per visitor network, in the
`v2026_component_favorite_votes` table of the Neon database the old site uses. v2 owns `v2026_` tables: their SQL lives next to the service that
reads them, and the root `drizzle.config.ts` ignores the prefix. Confirm
requirements before connecting services or changing data.

## Security and privacy

- Keep secrets server-side.
- Authenticate and authorize every protected read and mutation.
- Validate inputs and keep private data out of shared caches.
- Treat MDX as executable code; only process trusted content.
- Ask before exposing private listening, repository, or analytics data.
- Never commit secrets or print them in logs.

## Working style

- Inspect the project before editing.
- Read relevant version-matched Next.js documentation in
  node_modules/next/dist/docs before using version-sensitive APIs.
- Don't change production data, domains, or deployments without approval.
- Run relevant checks and report what was and wasn't verified.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
