# instant-nav rig: remcostoeten.nl v2

- BUILD: `EXPOSE_TESTING_API=1 bun run build`, served by Playwright's `webServer` as `next start --port 4321` (production build, local).
- EXPOSE: `experimental.exposeTestingApiInProductionBuild` is `process.env.EXPOSE_TESTING_API === "1"` in next.config.ts; never set for deploys.
- RUN: `bun run test:e2e` (build, then `playwright test`); after a build, `bunx playwright test <file>` alone. Base URL `http://localhost:4321` from playwright.config.ts. Specs are `tests/app/**/page.e2e.ts`, mirroring `src/app`.
- TEST USER: public; no authentication. State: dark theme default, English, content from `content/blog` and local data files.
- DRIFT: none known. `/packages` reads npm registry data through `use cache` at build time; an unreachable registry hides version badges, not asserted UI.
- CONTRACTS: initial load (`page.goto` in `instant()`) for /, /about, /blog, /blog/use-shortcut-release, /blog/topics/engineering, /packages, /packages/use-shortcut, /components, /components/empty-states, /tools, /tools/json-tool; marker is the h1 plus lead or first content heading. Client navigations: footer About/Blog/Packages/Tools from / (scroll to bottom first, the footer sits under the page column); breadcrumb Home from /about; /blog post link (intent, hover in `instant()`); /blog/topics card (viewport); /packages title link (viewport); /tools card (intent, hover in `instant()`).
- LOOP: local build, test, edit, repeat; Playwright owns the server lifecycle and fails on EADDRINUSE. No agent limits.
- LIVENESS: n/a; local build and start.
- WALLS: only chromium_headless_shell-1234 is cached, so @playwright/test is pinned to 1.62.0 (same revision). Low RAM: run one or a few spec files at a time if the full suite gets killed. Initial loads are fully prerendered, so no spec has request-time deferred content; lock engagement was proven by a temporary `await connection()` blocker that turned all 20 specs RED.
