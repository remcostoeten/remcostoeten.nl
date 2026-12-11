<h1 align="center">perf-baseline</h1>

A command-line tool that records a repeatable performance baseline of a Next.js app before a refactor and compares it with a baseline taken afterwards.

It reads the routes from the Next.js build manifests, runs mobile and desktop Lighthouse several times per route, captures browser diagnostics, screenshots and HAR files with Playwright, and writes everything to `timings_refactor/<name>/` in the project. A second command compares two baselines route by route and device by device.

- Routes come from `.next` build manifests, not from folder names, so route groups, parallel routes, catch-all and optional catch-all segments resolve to real URLs.
- Every route and device gets 3 Lighthouse runs by default. Reports use **medians**, never the best run.
- Failed, skipped and interrupted measurements are recorded as such and can be rerun with `--rerun-failed`.
- Cookies, auth headers and credential-like URL parameters are redacted from every saved file.
- An existing baseline is never overwritten. `--overwrite` moves it to `timings_refactor/.archive/` first.
- All values are lab measurements on this machine. No field (CrUX or RUM) data is collected.

## Requirements

- Node 22.19 or newer (Lighthouse 13 requires it). The project uses Node 24.
- Google Chrome or Chromium. The tool looks for `google-chrome-stable`, `google-chrome`, `chromium`, `chromium-browser` and `chrome` on `PATH`, or uses `CHROME_PATH` or `browser.executablePath`. On Arch Linux: `sudo pacman -S chromium`, or `google-chrome` from the AUR. Lighthouse and Playwright use the same binary, so no `playwright install` is needed.
- A production build of the app (`.next/`) and a running production server, or `--build` and `--start` to let the tool do both.

## Install

The tool lives in `tools/perf-baseline` with its own `package.json`, so it adds nothing to the app's dependencies.

```bash
cd tools/perf-baseline
bun install
```

Run it from the project root:

```bash
node tools/perf-baseline/bin/perf-baseline.mjs --help
```

To call it as `perf-baseline`, link it once (`bun link` or `npm link` inside `tools/perf-baseline`), or add a fish alias:

```bash
alias --save perf-baseline "node $PWD/tools/perf-baseline/bin/perf-baseline.mjs"
```

Run the alias command from the project root so `$PWD` points at it.

## Before and after workflow

```bash
bun run build:next
bun run start
```

In a second terminal, on the commit before the refactor:

```bash
perf-baseline --dry-run --name before
perf-baseline --name before
```

After the refactor, rebuild and restart the server the same way, then:

```bash
perf-baseline --name after
perf-baseline --dcompare before after
```

Open `timings_refactor/comparisons/before-vs-after/comparison.html`. Keep the machine, Chrome version, power profile and background load the same for both baselines; the comparison warns when Lighthouse, Chrome, repetitions or CPU differ.

`--build --start` runs the configured build, starts `next start` on the port of the base URL, measures, and stops the server again:

```bash
perf-baseline --name before --build --start
```

## CLI usage

```bash
perf-baseline --help
perf-baseline --version

perf-baseline --name before
perf-baseline --dcompare before after

perf-baseline --url http://localhost:3000 --name before
perf-baseline --routes routes.txt --name before
perf-baseline --route /pricing --name before
perf-baseline --repeat 5 --name before
perf-baseline --mobile-only --name before
perf-baseline --desktop-only --name before
perf-baseline --screenshots --name before
perf-baseline --har --name before
perf-baseline --dry-run --name before
```

| Flag                                 | Effect                                                                                                          |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `--name <name>`                      | Baseline folder under `timings_refactor/`. Letters, digits, `.`, `_`, `-`.                                      |
| `--url <url>`                        | Base URL of the running app.                                                                                    |
| `--routes <file>`                    | Audit only the paths in a text file, one per line, `#` for comments. Full URLs on the base origin are accepted. |
| `--route <path>`                     | Audit only this path. Repeat the flag for more.                                                                 |
| `--repeat <n>`                       | Lighthouse runs per route and device. Default 3.                                                                |
| `--concurrency <n>`                  | Routes measured in parallel. Default 1.                                                                         |
| `--mobile-only`, `--desktop-only`    | Measure one device.                                                                                             |
| `--screenshots`                      | Viewport and full-page screenshots.                                                                             |
| `--scroll-screenshots`               | Also screenshots after scrolling to the bottom and back.                                                        |
| `--har`                              | Redacted HAR file and network summary per route and device.                                                     |
| `--interactions`                     | Scripted interaction latency through the Event Timing API.                                                      |
| `--storage-state <file>`             | Playwright storage state for authenticated routes.                                                              |
| `--no-lighthouse`, `--no-browser`    | Skip Lighthouse or the Playwright diagnostics.                                                                  |
| `--build`, `--start`                 | Build first, start and stop the server.                                                                         |
| `--dry-run`                          | Discover routes, check dependencies and the server, print the plan. Writes nothing.                             |
| `--overwrite`                        | Archive an existing baseline with the same name, then measure.                                                  |
| `--rerun-failed`                     | Measure only the failed, partial, skipped or unfinished routes of an existing baseline.                         |
| `--dcompare <a> <b>`                 | Compare two baselines. `--compare` is an alias.                                                                 |
| `--config <file>`, `--project <dir>` | Use another config file or project root.                                                                        |
| `--yes`, `--verbose`, `--no-color`   | Confirm prompts, print debug output, disable colour. `NO_COLOR` is honoured.                                    |

Exit codes: `0` success, `1` fatal error, `2` invalid usage or configuration (including an existing baseline without `--overwrite`), `3` finished with failed or skipped routes, `130` or `143` interrupted. Ctrl+C finishes the current step, writes partial results and the summary, and closes every Chrome and Playwright browser. A second Ctrl+C exits immediately.

Arguments are passed to child processes as arrays, never through a shell, so paths with spaces work in fish and bash.

## Configuration

`perf-baseline.config.json` in the project root is optional. CLI flags override it, and it overrides the defaults in `src/config.mjs`.

```json
{
	"baseUrl": "http://localhost:3000",
	"autoDiscover": true,
	"routes": ["/campaign/landing"],
	"include": [],
	"exclude": ["/api/*", "/_next/*", "/admin/*"],
	"dynamicRoutes": {
		"/products/[id]": ["/products/example-product"],
		"/blog/[...slug]": ["/blog/example-post"]
	},
	"maxExamplesPerDynamicRoute": null,
	"devices": ["mobile", "desktop"],
	"viewports": {
		"mobile": {
			"width": 390,
			"height": 844,
			"deviceScaleFactor": 3,
			"isMobile": true,
			"hasTouch": true,
			"userAgent": null
		},
		"desktop": {
			"width": 1440,
			"height": 900,
			"deviceScaleFactor": 1,
			"isMobile": false,
			"hasTouch": false,
			"userAgent": null
		}
	},
	"repeat": 3,
	"concurrency": 1,
	"screenshots": {
		"enabled": false,
		"fullPage": true,
		"viewport": true,
		"afterScroll": false
	},
	"har": { "enabled": false, "slowRequestMs": 1000 },
	"auth": { "storageState": null, "applyTo": ["*"] },
	"lighthouse": {
		"enabled": true,
		"throttlingMethod": "simulate",
		"mobile": { "throttling": {}, "screenEmulation": {} },
		"desktop": { "throttling": {}, "screenEmulation": {} },
		"saveTraces": "median"
	},
	"browserDiagnostics": { "enabled": true, "readySelector": null },
	"interactions": {
		"enabled": false,
		"routes": {
			"/tools/json-tool": [{ "type": "click", "selector": "button" }]
		}
	},
	"timeouts": {
		"navigationMs": 60000,
		"lighthouseMs": 180000,
		"readinessMs": 15000,
		"quietWindowMs": 500,
		"serverStartMs": 90000
	},
	"browser": { "executablePath": null, "headless": true, "args": [] },
	"commands": { "build": ["bun", "run", "build:next"], "start": null }
}
```

- `routes` adds paths to the discovered ones. `--route` and `--routes` replace discovery instead and are not filtered by `include` or `exclude`.
- `include` and `exclude` take globs. `*` matches any characters including `/`, and `/api/*` also matches `/api`.
- `lighthouse.mobile` and `lighthouse.desktop` override Lighthouse throttling and screen emulation. Leave them empty to keep the standard Lighthouse mobile (Moto G Power, slow 4G, 4x CPU) and desktop presets, which keeps scores comparable with other Lighthouse reports.
- `saveTraces` keeps the trace and DevTools log of the representative run (`median`), of every run (`all`) or none.
- `commands.build` and `commands.start` are argument arrays. `null` uses `next build` and `next start -p <port>` from the project's `node_modules`.
- A mobile `userAgent` of `null` uses an Android Chrome string with the real Chrome version.

The config in this repository excludes `/admin/*`, which redirects to `/` without a session, and `/dev/*`, which answers 404 in production builds.

## Route discovery

Discovery reads these files from `.next/`:

- `app-path-routes-manifest.json` for App Router pages and route handlers, with route groups and `@slot` parallel routes folded into one URL.
- `server/pages-manifest.json` for Pages Router pages and API routes.
- `routes-manifest.json` for routes the other manifests miss.
- `prerender-manifest.json` for rendering mode (static or partially static, with revalidate times) and for concrete paths that the build prerendered for dynamic routes.
- `server/middleware-manifest.json` and `server/functions-config-manifest.json` for middleware or `proxy` matchers and runtime.

Only pages are audited. API routes, route handlers, metadata routes (robots, sitemap, icons, Open Graph images), interception routes and Next.js internals are listed in `metadata/routes.json` as not audited.

## Dynamic routes

A dynamic route is audited only for concrete example paths:

1. Paths listed under `dynamicRoutes` in the config.
2. Paths the build prerendered (`generateStaticParams` or `getStaticPaths`), limited by `maxExamplesPerDynamicRoute`.
3. The base path of an optional catch-all route, such as `/docs` for `/docs/[[...slug]]`.

A dynamic route without examples is reported as unresolved in the terminal, `metadata/routes.json` and `summary.html`. No baseline claims that every parameter value was tested.

## Authentication

Save a Playwright storage state after signing in, for example with `npx playwright codegen --save-storage=auth.json http://localhost:3000`, and pass it with `--storage-state auth.json` or `auth.storageState`. `auth.applyTo` limits it to matching routes. Playwright uses the storage state directly; Lighthouse receives the matching cookies as a `Cookie` header, which is removed from the saved Lighthouse JSON and HTML.

Before measuring, every route gets one request without following redirects. That request also warms the server cache. A route that redirects elsewhere, such as `/admin` to `/` without a session, is marked `skipped` with the reason instead of measuring the page it redirects to.

Keep storage state files out of git. The tool never copies them into `timings_refactor/`.

## Output

```text
timings_refactor/
├── before/
│   ├── metadata/       environment, git, routes, build, config, run-state
│   ├── routes/
│   │   └── <route>/
│   │       ├── mobile/
│   │       │   ├── lighthouse.json, lighthouse.html
│   │       │   ├── trace.json.gz, devtoolslog.json.gz
│   │       │   ├── runs/run-1.json.gz …
│   │       │   ├── screenshots/
│   │       │   ├── network.har, network-summary.json
│   │       │   └── result.json
│   │       └── desktop/
│   ├── summaries/      summary.json, summary.csv, summary.html
│   └── logs/           run.log, build.log, server.log
├── after/
├── comparisons/
│   └── before-vs-after/  comparison.json, .csv, .html, .md
└── .archive/           baselines replaced with --overwrite
```

Route folders are built from the path: `/` becomes `home`, `/blog/engineering/post` becomes `blog__engineering__post`, unsafe characters become `-`, and names that collide (also by case) get a hash suffix. `result.json` and `metadata/routes.json` map folders back to paths. `timings_refactor/` is in `.gitignore`; nothing is committed by the tool.

A baseline of 45 routes with screenshots takes roughly 500 MB to 1 GB. HAR files and `saveTraces: "all"` add more.

## Lighthouse reports

`lighthouse.json` and `lighthouse.html` are the representative run: the run closest to the medians of performance score, LCP and TBT. Every run is kept in `runs/`. `result.json` holds the per-run values and the medians of every numeric metric: the four category scores, FCP, LCP, CLS, TBT, Speed Index, Time to Interactive, server response time, DOM size, JavaScript execution and main-thread time, total and per-type transfer sizes and request count. It also lists failed audits per category with their descriptions, console errors, deprecated API use, inspector issues and SEO findings grouped into crawlability and metadata.

Open a trace in Chrome DevTools, Performance panel, Load profile. Unzip it first if your DevTools version does not accept `.json.gz`.

## Browser diagnostics, screenshots and HAR files

After Lighthouse, Playwright opens each route in a fresh context with fixed locale, timezone, colour scheme and blocked service workers. It waits for the `load` event, an optional `readySelector`, `document.fonts.ready` and a 500 ms window without open requests (long-lived streams ignored), not for `networkidle`. It then records TTFB, DOM node count, long tasks and their blocking time, CLS by session window, the LCP element, resource timing per initiator type, JS heap size, script, layout and style time from the Chrome DevTools Protocol, console errors, uncaught exceptions, failed requests, cache headers on `/_next/static`, missing compression, legacy image formats and images that are oversized, lazy above the fold or without dimensions. These measurements run without throttling and are not comparable with Lighthouse numbers.

Screenshots are 1440x900 on desktop and 390x844 on mobile, as viewport and full page, with animations stopped. `screenshots/metadata.json` lists the viewport, user agent, browser version and readiness state.

HAR files are recorded without response bodies. Cookie values, authorization and other credential headers, request bodies and credential-like query values are replaced with `[REDACTED]`. URLs, timings and other headers remain, so do not publish HAR files from authenticated sessions. The tool asks for confirmation (or `--yes`) before recording HAR with a storage state. `network-summary.json` lists request counts and transfer bytes per type, failed requests, third-party hosts, API response times, RSC requests and requests slower than `har.slowRequestMs`.

## Interaction latency

INP is a field metric and Lighthouse navigation reports do not contain it. With `--interactions`, Playwright performs scripted input after load and reads the Event Timing API. Configure steps per route under `interactions.routes` (`click`, `press`, `hover`, `type`). Routes without steps get Tab, Tab, Escape, which never submits or navigates. The result is labelled lab interaction latency, not INP.

## Comparison reports

`perf-baseline --dcompare before after` matches routes by path and compares mobile with mobile and desktop with desktop. For each metric it reports both values, the difference and the percentage change. A change from zero has no percentage and shows as unavailable instead of an invented number. Changes inside a noise band count as unchanged: 2 points for scores, 50 ms and 5 % for timings, 0.01 for CLS, 1 KiB and 1 % for bytes. The bands are listed in `comparison.json`.

Overall values are medians across the routes measured in both baselines, per device, next to the median of the per-route differences. Scores are never averaged and devices are never mixed. The reports list the five largest performance score improvements and regressions, the slowest routes by LCP, the largest JavaScript transfers, the worst CLS, newly failing and fixed audits, failed or skipped routes, and new and removed routes. In the terminal and HTML, improvements are green, regressions red, unchanged values grey and missing values marked unavailable.

## Limitations

- Lab data only. Results depend on the machine, its load and its power profile; compare baselines from the same machine.
- Lighthouse runs with simulated throttling by default. Small differences between runs are normal, which is why medians and noise bands are used.
- Dynamic routes are measured only for their example paths.
- First Load JS per route comes from `.next/diagnostics/route-bundle-stats.json` (Next.js 16) or the Pages Router build manifest. Next.js 16 no longer prints First Load JS in the build output, and the tool does not estimate it otherwise. Gzip sizes are computed by the tool from the chunk files.
- Interception routes are not audited; they only render through client-side navigation.
- `performance.memory` and the DevTools Protocol metrics are Chromium-only.
- A partially measured route (for example 2 of 3 runs) is included in medians and marked `partial`.

## Troubleshooting

- **No server answers**: start the production server (`bun run start`) or pass `--start`. Do not measure `next dev`.
- **No production build found**: run `bun run build:next` or pass `--build`.
- **The build is older than a source file**: rebuild so the baseline measures the current code.
- **No Chrome found**: install Chrome or Chromium, or set `CHROME_PATH`.
- **Baseline already exists**: use another `--name`, `--rerun-failed` to finish it, or `--overwrite` to archive it and start again.
- **A route is skipped with a redirect**: it needs a session; see Authentication.
- **Lighthouse ended on a different URL**: the route redirected during the run; `result.json` has a `warning` field.
- **Scores jump between runs**: close other heavy apps, keep `concurrency` at 1, raise `--repeat`.

## Development

```bash
cd tools/perf-baseline
bun install                          # lighthouse, chrome-launcher, playwright-core
bun run test                         # node:test suite with fixtures
node bin/perf-baseline.mjs --help    # CLI help
```

Source modules: `src/discovery` (manifests and route resolution), `src/lighthouse` (runner and metric extraction), `src/browser` (Playwright capture, page probe, HAR), `src/audit` (orchestration and run state), `src/report` (summaries, comparison, renderers), `src/project` (environment, build, server). Tests in `tests/` mirror `src/`.

<br/>

xxx,<br/>
[Remco Stoeten](https://remcostoeten.com)<br/>
<small>MIT</small>
