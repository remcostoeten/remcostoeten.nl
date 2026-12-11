import { parseArgs } from 'node:util'

const OPTIONS = {
	name: { type: 'string', short: 'n' },
	compare: { type: 'boolean' },
	dcompare: { type: 'boolean' },
	url: { type: 'string', short: 'u' },
	routes: { type: 'string' },
	route: { type: 'string', multiple: true, short: 'r' },
	repeat: { type: 'string' },
	concurrency: { type: 'string' },
	config: { type: 'string', short: 'c' },
	project: { type: 'string' },
	'mobile-only': { type: 'boolean' },
	'desktop-only': { type: 'boolean' },
	screenshots: { type: 'boolean' },
	'scroll-screenshots': { type: 'boolean' },
	har: { type: 'boolean' },
	interactions: { type: 'boolean' },
	'storage-state': { type: 'string' },
	'no-lighthouse': { type: 'boolean' },
	'no-browser': { type: 'boolean' },
	'dry-run': { type: 'boolean' },
	overwrite: { type: 'boolean' },
	'rerun-failed': { type: 'boolean' },
	build: { type: 'boolean' },
	start: { type: 'boolean' },
	yes: { type: 'boolean', short: 'y' },
	verbose: { type: 'boolean' },
	'no-color': { type: 'boolean' },
	help: { type: 'boolean', short: 'h' },
	version: { type: 'boolean', short: 'v' }
}

/**
 * @name parseCliArgs
 * @description Parses and validates CLI arguments into a command object.
 * Returns { command: 'help' | 'version' | 'compare' | 'run', ... } or
 * { error } for invalid input.
 *
 * @example
 * parseCliArgs(['--dcompare', 'before', 'after']).command === 'compare'
 */
export function parseCliArgs(argv) {
	let parsed
	try {
		parsed = parseArgs({
			args: argv,
			options: OPTIONS,
			allowPositionals: true,
			strict: true
		})
	} catch (error) {
		return { error: error.message.replace(/^TypeError \[[A-Z_]+\]: /, '') }
	}
	const { values, positionals } = parsed

	if (values.help) return { command: 'help' }
	if (values.version) return { command: 'version' }

	const common = {
		configPath: values.config,
		projectDir: values.project,
		verbose: Boolean(values.verbose),
		color: !values['no-color'],
		yes: Boolean(values.yes)
	}

	if (values.compare || values.dcompare) {
		if (positionals.length !== 2) {
			return {
				error: 'Comparison needs exactly two baseline names, for example: perf-baseline --dcompare before after'
			}
		}
		if (positionals[0] === positionals[1]) {
			return { error: 'Cannot compare a baseline with itself.' }
		}
		return {
			command: 'compare',
			before: positionals[0],
			after: positionals[1],
			...common
		}
	}

	if (positionals.length > 0) {
		return {
			error: `Unexpected argument "${positionals[0]}". Did you mean --name ${positionals[0]}?`
		}
	}

	if (!values.name) {
		return { error: 'Missing --name. Example: perf-baseline --name before' }
	}

	if (values['mobile-only'] && values['desktop-only']) {
		return { error: '--mobile-only and --desktop-only cannot be combined.' }
	}
	if (values['no-lighthouse'] && values['no-browser']) {
		return {
			error: '--no-lighthouse and --no-browser together would measure nothing.'
		}
	}
	if (values.overwrite && values['rerun-failed']) {
		return {
			error: '--overwrite archives the old baseline and --rerun-failed reuses it; pick one.'
		}
	}

	const overrides = {}
	if (values.url) overrides.baseUrl = values.url
	if (values.repeat !== undefined) {
		const repeat = Number(values.repeat)
		if (!Number.isInteger(repeat))
			return {
				error: `--repeat must be an integer, got "${values.repeat}".`
			}
		overrides.repeat = repeat
	}
	if (values.concurrency !== undefined) {
		const concurrency = Number(values.concurrency)
		if (!Number.isInteger(concurrency)) {
			return {
				error: `--concurrency must be an integer, got "${values.concurrency}".`
			}
		}
		overrides.concurrency = concurrency
	}
	if (values['mobile-only']) overrides.devices = ['mobile']
	if (values['desktop-only']) overrides.devices = ['desktop']
	if (values.screenshots || values['scroll-screenshots']) {
		overrides.screenshots = { enabled: true }
		if (values['scroll-screenshots'])
			overrides.screenshots.afterScroll = true
	}
	if (values.har) overrides.har = { enabled: true }
	if (values.interactions) overrides.interactions = { enabled: true }
	if (values['storage-state'])
		overrides.auth = { storageState: values['storage-state'] }
	if (values['no-lighthouse']) overrides.lighthouse = { enabled: false }
	if (values['no-browser']) overrides.browserDiagnostics = { enabled: false }

	const routeArgs = values.route ?? []
	for (const route of routeArgs) {
		if (!route.startsWith('/') && !/^https?:\/\//.test(route)) {
			return {
				error: `--route must be a path starting with "/" or a full URL, got "${route}".`
			}
		}
	}

	return {
		command: 'run',
		name: values.name,
		overrides,
		routeArgs,
		routesFile: values.routes,
		dryRun: Boolean(values['dry-run']),
		overwrite: Boolean(values.overwrite),
		rerunFailed: Boolean(values['rerun-failed']),
		build: Boolean(values.build),
		start: Boolean(values.start),
		...common
	}
}

export const HELP_TEXT = `
Usage
  perf-baseline --name <baseline> [options]
  perf-baseline --dcompare <before> <after>

Measure
  -n, --name <name>         Baseline name, saved to timings_refactor/<name>
  -u, --url <url>           Base URL of the running app (default http://localhost:3000)
      --routes <file>       Audit only the paths listed in a text file, one per line
  -r, --route <path>        Audit only this path; repeat the flag for more paths
      --repeat <n>          Lighthouse runs per route and device (default 3)
      --concurrency <n>     Routes audited in parallel (default 1)
      --mobile-only         Measure mobile only
      --desktop-only        Measure desktop only
      --screenshots         Save viewport and full-page screenshots
      --scroll-screenshots  Also save screenshots after scrolling the page
      --har                 Record a redacted HAR file per route and device
      --interactions        Measure scripted interaction latency (lab, not field INP)
      --storage-state <f>   Playwright storage state for authenticated routes
      --no-lighthouse       Skip Lighthouse, keep browser diagnostics
      --no-browser          Skip Playwright diagnostics, keep Lighthouse
      --build               Run the build command first and record its output
      --start               Start the production server and stop it afterwards
      --dry-run             Discover routes and print the plan without measuring
      --overwrite           Archive an existing baseline of the same name, then rerun
      --rerun-failed        Rerun only failed or unfinished routes of an existing baseline

Compare
      --dcompare <a> <b>    Compare two baselines (alias: --compare)

General
  -c, --config <file>       Config file (default ./perf-baseline.config.json)
      --project <dir>       Next.js project root (default: nearest from the working directory)
  -y, --yes                 Answer yes to confirmation prompts
      --verbose             Print debug output
      --no-color            Disable colours (NO_COLOR is honoured as well)
  -h, --help                Show this help
  -v, --version             Show the version

Exit codes
  0  success
  1  fatal error (missing dependency, unreachable server, invalid data)
  2  invalid usage or configuration
  3  finished, but one or more routes failed or were skipped
  130/143  interrupted by SIGINT/SIGTERM; partial results are kept
`
