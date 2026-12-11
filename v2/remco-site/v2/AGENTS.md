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

## Performance and architecture

- Use Next.js App Router, TypeScript, Bun, Oxlint, and Oxfmt.
- Prefer Server Components and small client boundaries.
- Keep the hero and likely LCP element in initial HTML.
- Don't block the page on Spotify or GitHub.
- Render trusted local MDX and syntax highlighting on the server.
- Measure performance before and after changes.
- Experimental features are welcome when justified and measured.
- Document experimental flags, risks, and rollback.

## Planned features

Portfolio, Spotify activity, GitHub contributions, MDX blog,
custom analytics, and a protected Better Auth/Postgres admin.
Confirm requirements before connecting services or changing data.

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
