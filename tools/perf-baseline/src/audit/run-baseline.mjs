import { appendFileSync, existsSync } from 'node:fs'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { loadConfigFile, resolveConfig } from '../config.mjs'
import { readBundleStats, readNextBuild } from '../discovery/manifests.mjs'
import { parseRoutesFile, resolveRoutes } from '../discovery/routes.mjs'
import {
	commandFromConfig,
	newestSourceChange,
	nextBinary,
	readBuildSizes,
	runBuild
} from '../project/build.mjs'
import {
	findProjectRoot,
	readEnvironment,
	readGitInfo
} from '../project/environment.mjs'
import { checkServer, probeRoute, startServer } from '../project/server.mjs'
import {
	renderSummaryCsv,
	renderSummaryHtml,
	printSummary
} from '../report/render.mjs'
import { buildSummary, validateSummary } from '../report/summary.mjs'
import { readJson, relativeTo, writeJson } from '../shared/fs.mjs'
import {
	assignFolderNames,
	resolveOutputPaths,
	validateBaselineName
} from '../shared/paths.mjs'
import {
	abortSignal,
	findExecutable,
	runCleanups,
	runCommand
} from '../shared/process.mjs'
import { redactUrl } from '../shared/redact.mjs'
import { UsageError } from '../shared/errors.mjs'
import {
	configureUi,
	confirm,
	createProgress,
	formatDuration,
	log,
	paint
} from '../shared/ui.mjs'
import {
	deviceStatus,
	measureLighthouse,
	writeDeviceResult
} from './measure-route.mjs'
import {
	createRunState,
	createStateWriter,
	loadRunState,
	tasksToRerun
} from './state.mjs'

const MIN_NODE = [22, 19]
const CHROME_CANDIDATES = [
	'google-chrome-stable',
	'google-chrome',
	'chromium',
	'chromium-browser',
	'chrome'
]

function checkNodeVersion() {
	const [major, minor] = process.versions.node.split('.').map(Number)
	if (major < MIN_NODE[0] || (major === MIN_NODE[0] && minor < MIN_NODE[1])) {
		throw new Error(
			`Node ${MIN_NODE.join('.')} or newer is required (Lighthouse 13), found ${process.version}.`
		)
	}
}

async function checkDependencies(config) {
	const missing = []
	for (const name of ['lighthouse', 'chrome-launcher', 'playwright-core']) {
		try {
			await import(name)
		} catch {
			missing.push(name)
		}
	}
	if (missing.length > 0) {
		const toolDir = path.resolve(import.meta.dirname, '..', '..')
		throw new Error(
			`Missing packages: ${missing.join(', ')}. Install them with: cd "${toolDir}" && bun install (or npm install)`
		)
	}
	const chromePath = findExecutable([
		config.browser.executablePath,
		process.env.CHROME_PATH,
		...CHROME_CANDIDATES
	])
	if (!chromePath) {
		throw new Error(
			'No Chrome or Chromium found. Install one (Arch: sudo pacman -S chromium, or google-chrome from the AUR), or set browser.executablePath in the config or CHROME_PATH.'
		)
	}
	const version = await runCommand(chromePath, ['--version'])
	return { chromePath, chromeVersion: version.stdout.trim() || null }
}

function cookieHeaderFor(storageState, baseUrl) {
	const host = new URL(baseUrl).hostname
	const cookies = (storageState?.cookies ?? []).filter(cookie => {
		const domain = String(cookie.domain ?? '').replace(/^\./, '')
		return host === domain || host.endsWith(`.${domain}`)
	})
	return cookies.length > 0
		? cookies.map(cookie => `${cookie.name}=${cookie.value}`).join('; ')
		: null
}

async function collectExplicitRoutes(options) {
	const routes = (options.routeArgs ?? []).map(route => ({
		path: route,
		source: 'cli --route'
	}))
	if (options.routesFile) {
		const file = path.resolve(options.routesFile)
		if (!existsSync(file))
			throw new UsageError(`Routes file not found: ${file}`)
		for (const route of parseRoutesFile(await readFile(file, 'utf8'))) {
			routes.push({
				path: route,
				source: `routes file ${path.basename(file)}`
			})
		}
		if (routes.length === 0)
			throw new UsageError(`Routes file ${file} lists no routes.`)
	}
	return routes
}

function attachBundles(targets, bundleStats) {
	for (const target of targets) {
		target.bundle = target.pattern
			? (bundleStats.routes[target.pattern] ?? null)
			: null
	}
}

function printPlan({ projectRoot, build, plan, config, environment }) {
	log.step('Project')
	log.detail(`Root: ${projectRoot}`)
	if (environment) {
		log.detail(
			`Next ${environment.packages.next.installed ?? environment.packages.next.declared ?? 'n/a'}, React ${environment.packages.react.installed ?? 'n/a'}, Node ${environment.node}, ${environment.packageManager.name}`
		)
	}
	if (build) {
		log.detail(
			`Router: ${[build.router.app ? 'App Router' : null, build.router.pages ? 'Pages Router' : null].filter(Boolean).join(' + ') || 'unknown'}, build ${build.buildId} from ${build.builtAt}`
		)
		if (build.middleware.present) {
			log.detail(
				`${build.middleware.file} (${build.middleware.runtime}) matches: ${build.middleware.matchers.map(matcher => matcher.source ?? matcher.regexp).join(', ')}`
			)
		}
	}
	log.step(`Routes to audit: ${plan.targets.length}`)
	for (const target of plan.targets) {
		const flags = [
			target.pattern && target.pattern !== target.path
				? paint('grey', target.pattern)
				: null,
			paint('grey', target.rendering),
			target.middleware ? paint('yellow', 'middleware') : null,
			target.useAuth ? paint('magenta', 'auth') : null,
			target.inBuildManifest
				? null
				: paint('yellow', 'not in build manifests')
		].filter(Boolean)
		log.plain(`  ${target.path}  ${flags.join('  ')}`)
	}
	if (plan.unresolved.length > 0) {
		log.step(`Unresolved: ${plan.unresolved.length}`)
		for (const item of plan.unresolved)
			log.plain(
				`  ${paint('yellow', item.pattern)}  ${paint('grey', item.reason)}`
			)
	}
	if (plan.invalid.length > 0) {
		log.step(`Invalid route input: ${plan.invalid.length}`)
		for (const item of plan.invalid)
			log.plain(
				`  ${paint('red', item.input)}  ${paint('grey', item.reason)}`
			)
	}
	if (plan.excluded.length > 0)
		log.detail(
			`Excluded: ${plan.excluded.map(item => `${item.path} (${item.rule})`).join(', ')}`
		)
	if (plan.notAudited.length > 0) {
		log.detail(
			`Not audited (not pages): ${plan.notAudited.length} API, route handler, metadata or internal routes`
		)
	}
	const devices = config.devices.length
	const lighthouseRuns = config.lighthouse.enabled
		? plan.targets.length * devices * config.repeat
		: 0
	const captures = config.browserDiagnostics.enabled
		? plan.targets.length * devices
		: 0
	const estimate =
		(lighthouseRuns * 15000 + captures * 6000) / config.concurrency
	log.step('Plan')
	log.detail(
		`${config.devices.join(' + ')}, ${config.repeat} Lighthouse run(s) each: ${lighthouseRuns} Lighthouse runs, ${captures} browser captures`
	)
	log.detail(
		`Screenshots ${config.screenshots.enabled ? 'on' : 'off'}, HAR ${config.har.enabled ? 'on' : 'off'}, interactions ${config.interactions.enabled ? 'on' : 'off'}, concurrency ${config.concurrency}`
	)
	log.detail(`Rough duration: ${formatDuration(estimate)}`)
}

async function prepareProject(options) {
	const startDir = options.projectDir
		? path.resolve(options.projectDir)
		: process.cwd()
	const projectRoot =
		(await findProjectRoot(startDir)) ??
		(options.projectDir ? startDir : null)
	if (!projectRoot) {
		throw new UsageError(
			`No Next.js project found from ${startDir}. Run inside the project or pass --project <dir>.`
		)
	}
	const { fileConfig, configPath } = await loadConfigFile(
		projectRoot,
		options.configPath
	)
	const overrides = structuredClone(options.overrides ?? {})
	if (overrides.auth?.storageState)
		overrides.auth.storageState = path.resolve(overrides.auth.storageState)
	const { config, errors, warnings } = resolveConfig(
		fileConfig,
		overrides,
		configPath ? path.dirname(configPath) : projectRoot
	)
	if (errors.length > 0)
		throw new UsageError(
			`Invalid configuration:\n  - ${errors.join('\n  - ')}`
		)
	return { projectRoot, config, configPath, warnings }
}

/**
 * @name runBaseline
 * @description Runs a complete baseline: dependency checks, optional build,
 * route discovery, Lighthouse and Playwright measurements per route and
 * device, metadata and summaries. Returns the process exit code.
 *
 * @example
 * const code = await runBaseline({ name: 'before', overrides: {}, routeArgs: [] })
 */
export async function runBaseline(options) {
	const nameError = validateBaselineName(options.name)
	if (nameError) throw new UsageError(nameError)
	checkNodeVersion()

	const { projectRoot, config, configPath, warnings } =
		await prepareProject(options)
	for (const warning of warnings) log.warn(warning)
	log.detail(
		configPath
			? `Config: ${configPath}`
			: 'Config: defaults (no perf-baseline.config.json found)'
	)

	const dependencies = await checkDependencies(config)
	log.detail(
		`Chrome: ${dependencies.chromeVersion ?? dependencies.chromePath}`
	)

	const paths = resolveOutputPaths(projectRoot, options.name)
	const explicitRoutes = await collectExplicitRoutes(options)
	const exists = existsSync(paths.baseline)

	if (options.dryRun) {
		let build = null
		try {
			build = await readNextBuild(projectRoot)
		} catch (error) {
			log.warn(error.message)
		}
		const plan = resolveRoutes({ build, config, explicitRoutes })
		const environment = await readEnvironment(projectRoot, dependencies)
		printPlan({ projectRoot, build, plan, config, environment })
		const server = await checkServer(config.baseUrl, 5000)
		if (server.ok)
			log.success(
				`Server answers at ${config.baseUrl} (HTTP ${server.status})`
			)
		else
			log.warn(
				`No server at ${config.baseUrl} (${server.error}). Start it first or pass --start.`
			)
		if (exists && !options.rerunFailed && !options.overwrite) {
			log.warn(
				`Baseline "${options.name}" already exists; a real run needs --overwrite, --rerun-failed or another name.`
			)
		}
		log.success('Dry run finished. Nothing was written.')
		return plan.targets.length > 0 ? 0 : 2
	}

	let previousState = null
	if (options.rerunFailed) {
		if (!exists)
			throw new UsageError(
				`--rerun-failed needs an existing baseline, but ${paths.baseline} does not exist.`
			)
		previousState = await loadRunState(paths.state)
		if (!previousState)
			throw new UsageError(
				`No run state found at ${paths.state}; cannot tell which routes failed.`
			)
	} else if (exists) {
		const allowed =
			options.overwrite ||
			options.yes ||
			(await confirm(
				`Baseline "${options.name}" exists. Archive it and measure again?`
			))
		if (!allowed) {
			throw new UsageError(
				`Baseline "${options.name}" already exists at ${paths.baseline}. Use another --name, --rerun-failed, or --overwrite (the old baseline is moved to ${path.join('timings_refactor', '.archive')}, never deleted).`
			)
		}
		const stamp = new Date().toISOString().replace(/[:.]/g, '-')
		const archived = path.join(paths.archive, `${options.name}-${stamp}`)
		await mkdir(paths.archive, { recursive: true })
		await rename(paths.baseline, archived)
		log.info(`Archived the existing baseline to ${archived}`)
	}

	if (config.har.enabled && config.auth.storageState) {
		log.warn(
			'HAR recording with an authenticated session. Sensitive headers, cookies and credential-like query values are redacted, but URLs and timing data remain. Do not share HAR files publicly.'
		)
		if (
			!options.yes &&
			!(await confirm('Record HAR files for authenticated routes?'))
		) {
			throw new UsageError(
				'HAR recording with authentication was not confirmed. Pass --yes to confirm non-interactively.'
			)
		}
	}

	await mkdir(paths.logs, { recursive: true })
	await mkdir(paths.metadata, { recursive: true })
	const runLogPath = path.join(paths.logs, 'run.log')
	configureUi({ logSink: line => appendFileSync(runLogPath, line) })
	log.debug(
		`Run started with argv: ${process.argv
			.slice(2)
			.map(arg => redactUrl(arg))
			.join(' ')}`
	)

	let buildRun = null
	if (options.build) {
		const command = commandFromConfig(config.commands.build, [
			nextBinary(projectRoot),
			'build'
		])
		log.step(`Building: ${command.join(' ')}`)
		buildRun = await runBuild({
			projectRoot,
			command,
			logPath: path.join(paths.logs, 'build.log')
		})
		if (buildRun.exitCode !== 0) {
			await writeJson(path.join(paths.metadata, 'build.json'), {
				buildRun
			})
			throw new Error(
				`Build failed with exit code ${buildRun.exitCode}. See ${path.join(paths.logs, 'build.log')}.`
			)
		}
		log.success(`Build finished in ${formatDuration(buildRun.durationMs)}`)
	}

	let build = null
	try {
		build = await readNextBuild(projectRoot)
	} catch (error) {
		if (explicitRoutes.length === 0 && config.routes.length === 0)
			throw error
		log.warn(
			`${error.message} Continuing with manually listed routes only.`
		)
	}

	let plan = resolveRoutes({ build, config, explicitRoutes })
	if (previousState) {
		const rerun = new Set(tasksToRerun(previousState, config.devices))
		plan = {
			...plan,
			targets: (previousState.targets ?? []).filter(target =>
				rerun.has(target.path)
			)
		}
		if (explicitRoutes.length > 0) {
			const wanted = new Set(
				resolveRoutes({ build, config, explicitRoutes }).targets.map(
					target => target.path
				)
			)
			plan.targets = plan.targets.filter(target =>
				wanted.has(target.path)
			)
		}
		log.info(
			`Rerunning ${plan.targets.length} route(s) with failed, partial, skipped or unfinished measurements.`
		)
	}
	for (const item of plan.invalid)
		log.warn(`Ignored route "${item.input}": ${item.reason}`)
	if (plan.targets.length === 0) {
		log.warn(previousState ? 'Nothing to rerun.' : 'No routes to audit.')
		return previousState ? 0 : 2
	}

	const bundleStats = build
		? await readBundleStats(projectRoot)
		: { source: null, routes: {} }
	if (!previousState) {
		const folders = assignFolderNames(
			plan.targets.map(target => target.path)
		)
		for (const target of plan.targets)
			target.folder = folders.get(target.path)
	}
	attachBundles(plan.targets, bundleStats)

	const environment = await readEnvironment(projectRoot, dependencies)
	const git = await readGitInfo(projectRoot)
	printPlan({ projectRoot, build, plan, config, environment })

	const staleness = build
		? await newestSourceChange(projectRoot, [
				'src',
				'app',
				'pages',
				'components',
				'public'
			])
		: null
	if (build && staleness && staleness.mtimeMs > Date.parse(build.builtAt)) {
		log.warn(
			`The build (${build.builtAt}) is older than ${staleness.file}. Rebuild (or pass --build) so the baseline measures the current code.`
		)
	}

	let server = null
	const serverCheck = await checkServer(config.baseUrl, 5000)
	if (!serverCheck.ok) {
		if (!options.start) {
			throw new Error(
				`No server answers at ${config.baseUrl} (${serverCheck.error}). Start the production server (for example: bun run start), or pass --start.`
			)
		}
		const port = new URL(config.baseUrl).port || '3000'
		const command = commandFromConfig(config.commands.start, [
			nextBinary(projectRoot),
			'start',
			'-p',
			port
		])
		log.step(`Starting server: ${command.join(' ')}`)
		server = await startServer({
			command,
			cwd: projectRoot,
			baseUrl: config.baseUrl,
			logPath: path.join(paths.logs, 'server.log'),
			timeoutMs: config.timeouts.serverStartMs
		})
		log.success(`Server is up (pid ${server.pid})`)
	} else if (options.start) {
		log.warn(
			`A server already answers at ${config.baseUrl}; using it instead of starting another.`
		)
	}

	const metadataBuild = {
		buildId: build?.buildId ?? null,
		builtAt: build?.builtAt ?? null,
		newestSourceChange: staleness
			? {
					file: staleness.file,
					modifiedAt: new Date(staleness.mtimeMs).toISOString()
				}
			: null,
		router: build?.router ?? null,
		basePath: build?.basePath ?? null,
		i18n: build?.i18n ?? null,
		redirectCount: build?.redirectCount ?? null,
		middleware: build?.middleware ?? null,
		bundleStats,
		buildSizes: build ? await readBuildSizes(build.distDir) : null,
		buildRun,
		notes: [
			'First Load JS comes from the Next.js build diagnostics (uncompressed). Gzip sizes are computed by perf-baseline from the chunk files.',
			'Next.js 16 no longer prints First Load JS in the build output; perf-baseline does not estimate it from other sources.'
		]
	}
	const settings = {
		baseUrl: config.baseUrl,
		devices: config.devices,
		repeat: config.repeat,
		concurrency: config.concurrency,
		throttlingMethod: config.lighthouse.throttlingMethod,
		lighthouseVersion: environment.tooling.lighthouse,
		chromeVersion: dependencies.chromeVersion,
		viewports: config.viewports,
		lighthouseEnabled: config.lighthouse.enabled,
		browserDiagnosticsEnabled: config.browserDiagnostics.enabled,
		machine: {
			cpuModel: environment.system.cpuModel,
			cpuCount: environment.system.cpuCount,
			totalMemoryBytes: environment.system.totalMemoryBytes
		}
	}

	if (!previousState) {
		await writeJson(
			path.join(paths.metadata, 'environment.json'),
			environment
		)
		await writeJson(path.join(paths.metadata, 'git.json'), git)
		await writeJson(path.join(paths.metadata, 'build.json'), metadataBuild)
		await writeJson(path.join(paths.metadata, 'config.json'), {
			configPath,
			config
		})
		await writeJson(path.join(paths.metadata, 'routes.json'), {
			generatedAt: new Date().toISOString(),
			note: 'Dynamic routes are audited only for the listed example paths. No claim is made that every possible parameter value was tested.',
			sources: build
				? [
						'.next/app-path-routes-manifest.json',
						'.next/server/pages-manifest.json',
						'.next/routes-manifest.json',
						'.next/prerender-manifest.json'
					]
				: [],
			discovered: build?.routes ?? [],
			targets: plan.targets,
			unresolved: plan.unresolved,
			excluded: plan.excluded,
			notAudited: plan.notAudited,
			invalid: plan.invalid
		})
	}

	const state =
		previousState ??
		createRunState(options.name, plan.targets, config.devices)
	state.status = 'running'
	state.invocations.push({
		startedAt: new Date().toISOString(),
		mode: previousState ? 'rerun-failed' : 'full',
		routes: plan.targets.length,
		argv: process.argv.slice(2).map(arg => redactUrl(arg))
	})
	const writer = createStateWriter(state, paths.state)
	await writer.persist()

	const runner = config.lighthouse.enabled
		? await import('../lighthouse/runner.mjs')
		: null
	const capture = config.browserDiagnostics.enabled
		? await import('../browser/capture.mjs')
		: null
	const storageState = config.auth.storageState
		? await readJson(config.auth.storageState)
		: null
	const cookieHeader = storageState
		? cookieHeaderFor(storageState, config.baseUrl)
		: null

	const perTarget =
		config.devices.length *
		((config.lighthouse.enabled ? config.repeat : 0) +
			(config.browserDiagnostics.enabled ? 1 : 0))
	const progress = createProgress(plan.targets.length * perTarget)
	const queue = [...plan.targets]
	const startedAt = Date.now()
	let failures = 0

	async function measureTarget(target, browserHandle) {
		const url = new URL(target.path, `${config.baseUrl}/`).toString()
		const routeDir = path.join(paths.routes, target.folder)
		const useCookie = target.useAuth ? cookieHeader : null
		progress.update(`${target.path} warm-up request`)
		const probe = await probeRoute(url, {
			cookieHeader: useCookie,
			timeoutMs: config.timeouts.navigationMs
		})
		let auditUrl = url
		let skipReason = null
		if (!probe.ok) skipReason = `Request failed: ${probe.error}`
		else if (probe.status >= 400) skipReason = `HTTP ${probe.status}`
		else if (probe.status >= 300 && probe.location) {
			const redirectTarget = new URL(probe.location)
			const sameRoute =
				redirectTarget.origin === new URL(url).origin &&
				redirectTarget.pathname.replace(/\/+$/, '') ===
					new URL(url).pathname.replace(/\/+$/, '')
			if (sameRoute) auditUrl = probe.location
			else {
				skipReason = `Redirects (HTTP ${probe.status}) to ${redactUrl(probe.location)}${target.middleware ? ' via middleware' : ''}; likely requires authentication. Provide auth.storageState to audit it.`
			}
		}

		for (const device of config.devices) {
			if (abortSignal.aborted) return
			const outDir = path.join(routeDir, device)
			await mkdir(outDir, { recursive: true })
			const result = {
				schemaVersion: 1,
				path: target.path,
				url: redactUrl(auditUrl),
				pattern: target.pattern,
				device,
				startedAt: new Date().toISOString(),
				finishedAt: null,
				status: 'running',
				error: null,
				preflight: {
					...probe,
					location: probe.location ? redactUrl(probe.location) : null
				},
				lighthouse: null,
				browser: null
			}
			if (skipReason) {
				result.status =
					probe.ok && probe.status >= 300 && probe.status < 400
						? 'skipped'
						: 'failed'
				result.error = skipReason
				result.finishedAt = new Date().toISOString()
				await writeDeviceResult(outDir, result)
				await writer.setTask(
					target.path,
					device,
					result.status,
					skipReason
				)
				for (
					let index = 0;
					index < perTarget / config.devices.length;
					index += 1
				)
					progress.tick()
				failures += 1
				log.warn(`${target.path} ${device}: ${skipReason}`)
				continue
			}
			await writer.setTask(target.path, device, 'running')

			if (runner) {
				result.lighthouse = await measureLighthouse({
					url: auditUrl,
					device,
					config,
					chromePath: dependencies.chromePath,
					outDir,
					runner,
					extraHeaders: useCookie ? { Cookie: useCookie } : null,
					onRun: run => {
						if (run > 1) progress.tick()
						progress.update(
							`${target.path}  ${device}  Lighthouse ${run}/${config.repeat}`
						)
					}
				})
				progress.tick()
				for (const run of result.lighthouse.runs) {
					if (!run.ok)
						log.warn(
							`${target.path} ${device} Lighthouse run ${run.run}: ${run.error}`
						)
				}
			}
			if (capture && !abortSignal.aborted) {
				progress.update(
					`${target.path}  ${device}  browser diagnostics`
				)
				try {
					result.browser = await capture.captureRoute({
						browser: browserHandle.browser,
						url: auditUrl,
						device,
						config,
						outDir,
						useAuth: target.useAuth,
						routePath: target.path
					})
				} catch (error) {
					result.browser = { error: error.message }
					log.warn(
						`${target.path} ${device} browser capture: ${error.message}`
					)
				}
				progress.tick()
			}

			result.status =
				abortSignal.aborted &&
				(!result.lighthouse ||
					result.lighthouse.runsAttempted < config.repeat)
					? 'partial'
					: deviceStatus({
							lighthouse: result.lighthouse,
							browser: result.browser,
							config
						})
			if (result.status !== 'complete') {
				failures += 1
				const reasons = [
					result.lighthouse &&
					result.lighthouse.runsSucceeded < config.repeat
						? `${result.lighthouse.runsSucceeded}/${config.repeat} Lighthouse runs succeeded`
						: null,
					result.browser?.error
						? `browser capture failed: ${result.browser.error}`
						: null,
					abortSignal.aborted ? 'interrupted' : null
				].filter(Boolean)
				result.error = reasons.join('; ') || null
			}
			if (result.lighthouse?.representative?.finalUrl) {
				const finalPath =
					new URL(
						result.lighthouse.representative.finalUrl
					).pathname.replace(/\/+$/, '') || '/'
				const wantedPath =
					new URL(auditUrl).pathname.replace(/\/+$/, '') || '/'
				if (finalPath !== wantedPath) {
					result.warning = `Lighthouse ended on ${result.lighthouse.representative.finalUrl}, not on the requested route.`
					log.warn(`${target.path} ${device}: ${result.warning}`)
				}
			}
			result.finishedAt = new Date().toISOString()
			await writeDeviceResult(outDir, result)
			await writer.setTask(
				target.path,
				device,
				result.status,
				result.error
			)
			const performance = result.lighthouse?.median?.performance
			const message = `${target.path}  ${paint('grey', device)}  ${performance !== undefined && performance !== null ? `performance ${Math.round(performance)}` : ''}  ${paint('grey', result.status)}`
			if (result.status === 'complete') log.success(message)
			else log.warn(message)
		}
	}

	async function worker() {
		const browserHandle = capture
			? await capture.launchBrowser({
					config,
					chromePath: dependencies.chromePath
				})
			: null
		try {
			while (queue.length > 0 && !abortSignal.aborted) {
				const target = queue.shift()
				try {
					await measureTarget(target, browserHandle)
				} catch (error) {
					failures += 1
					log.error(`${target.path}: ${error.message}`)
					for (const device of config.devices)
						await writer.setTask(
							target.path,
							device,
							'failed',
							error.message
						)
				}
			}
		} finally {
			await browserHandle?.close()
		}
	}

	log.step('Measuring')
	try {
		await Promise.all(
			Array.from(
				{ length: Math.min(config.concurrency, plan.targets.length) },
				() => worker()
			)
		)
	} finally {
		progress.stop()
		if (server) {
			await server.stop()
			log.info('Stopped the server that perf-baseline started.')
		}
	}

	const interrupted = abortSignal.aborted
	const finalStatus = interrupted
		? 'interrupted'
		: Object.values(state.tasks).every(byDevice =>
					config.devices.every(
						device => byDevice[device]?.status === 'complete'
					)
			  )
			? 'complete'
			: 'incomplete'
	await writer.setStatus(finalStatus)

	const summaryResults = new Map()
	for (const target of state.targets) {
		const byDevice = {}
		for (const device of config.devices) {
			const result = await readJson(
				path.join(paths.routes, target.folder, device, 'result.json'),
				null
			)
			if (result) byDevice[device] = result
		}
		summaryResults.set(target.path, byDevice)
	}
	const routesMeta = await readJson(
		path.join(paths.metadata, 'routes.json'),
		{ unresolved: [], excluded: [], notAudited: [] }
	)
	const gitMeta = await readJson(path.join(paths.metadata, 'git.json'), git)
	const createdState = state.startedAt
	const summary = buildSummary({
		name: options.name,
		status: finalStatus,
		targets: state.targets,
		results: summaryResults,
		meta: {
			createdAt: createdState,
			project: { name: environment.project.name, git: gitMeta },
			settings,
			unresolved: routesMeta.unresolved,
			excluded: routesMeta.excluded,
			notAuditedCount: routesMeta.notAudited.length
		}
	})
	const problems = validateSummary(summary)
	if (problems.length > 0)
		throw new Error(
			`Summary failed validation:\n  - ${problems.join('\n  - ')}`
		)
	await writeJson(path.join(paths.summaries, 'summary.json'), summary)
	await writeFile(
		path.join(paths.summaries, 'summary.csv'),
		renderSummaryCsv(summary)
	)
	await writeFile(
		path.join(paths.summaries, 'summary.html'),
		renderSummaryHtml(summary)
	)

	printSummary(summary)
	log.step('Done')
	log.detail(
		`Duration ${formatDuration(Date.now() - startedAt)}, status ${finalStatus}`
	)
	log.detail(
		`Summary: ${relativeTo(process.cwd(), path.join(paths.summaries, 'summary.html'))}`
	)
	log.detail(`Logs: ${relativeTo(process.cwd(), runLogPath)}`)
	if (summary.unresolved.length > 0)
		log.warn(
			`${summary.unresolved.length} dynamic route(s) could not be resolved and were not audited; see metadata/routes.json.`
		)
	if (finalStatus !== 'complete') {
		log.warn(
			`Some measurements are not complete. Rerun them with: perf-baseline --name ${options.name} --rerun-failed`
		)
	}
	await runCleanups()
	if (interrupted)
		return String(abortSignal.reason?.message).includes('SIGTERM')
			? 143
			: 130
	return failures > 0 || finalStatus !== 'complete' ? 3 : 0
}
