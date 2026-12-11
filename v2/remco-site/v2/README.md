# remcostoeten.nl v2

## Development

```bash
bun run dev
```

## Checks

```bash
bun run lint
bun run typecheck
bun run build
```

## Content

Edit `src/core/configs/site-config.ts` to add confirmed profile URLs.

The example MDX post is at `src/app/blog/hello-world/page.mdx`.
It is marked noindex; replace it before publishing.

Add new public pages to `src/app/sitemap.ts`.
