import { existsSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { readJson } from '../shared/fs.mjs'

const INTERNAL_PATTERNS = new Set([
	'/_not-found',
	'/_global-error',
	'/_error',
	'/_app',
	'/_document',
	'/404',
	'/500'
])

// Matches Next.js metadata route segments: robots.txt, sitemap.xml, manifest files, favicon.ico and hashed icon or OG image routes.
const METADATA_SEGMENT =
	/^(robots\.txt|sitemap(\.xml)?|manifest\.(webmanifest|json)|favicon\.ico|(opengraph-image|twitter-image|icon|apple-icon)(-[a-z0-9]+)?(\.[a-z]+)?)$/i

// Matches an interception route marker segment such as (.), (..), (...) or (..)(..).
const INTERCEPTION_SEGMENT = /^(\(\.{1,3}\))+/

// Matches a route group segment such as (marketing) but not an interception marker.
const GROUP_SEGMENT = /^\((?!\.)[^)]+\)$/

/**
 * @name parseDynamicSegments
 * @description Lists the dynamic segments of a Next.js route pattern with
 * their kind: dynamic ([id]), catch-all ([...slug]) or optional catch-all
 * ([[...slug]]).
 *
 * @example
 * parseDynamicSegments('/docs/[[...slug]]')[0].kind === 'optional-catch-all'
 */
export function parseDynamicSegments(pattern) {
	const params = []
	for (const segment of pattern.split('/')) {
		let match = /^\[\[\.\.\.([^\]]+)\]\]$/.exec(segment)
		if (match) {
			params.push({ name: match[1], kind: 'optional-catch-all' })
			continue
		}
		match = /^\[\.\.\.([^\]]+)\]$/.exec(segment)
		if (match) {
			params.push({ name: match[1], kind: 'catch-all' })
			continue
		}
		match = /^\[([^\]]+)\]$/.exec(segment)
		if (match) params.push({ name: match[1], kind: 'dynamic' })
	}
	return params
}

/**
 * @name patternToRegExp
 * @description Converts a Next.js route pattern into a RegExp that matches
 * concrete paths, honouring dynamic, catch-all and optional catch-all
 * segments and an optional trailing slash.
 *
 * @example
 * patternToRegExp('/blog/[...slug]').test('/blog/a/b') === true
 */
export function patternToRegExp(pattern) {
	if (pattern === '/') return /^\/?$/
	let source = ''
	for (const segment of pattern.split('/').filter(Boolean)) {
		if (/^\[\[\.\.\.[^\]]+\]\]$/.test(segment)) {
			source += '(?:/(.+?))?'
		} else if (/^\[\.\.\.[^\]]+\]$/.test(segment)) {
			source += '/(.+?)'
		} else if (/^\[[^\]]+\]$/.test(segment)) {
			source += '/([^/]+?)'
		} else {
			source += `/${segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`
		}
	}
	return new RegExp(`^${source || ''}/?$`)
}

/**
 * @name classifyRoute
 * @description Classifies a route pattern as page, api, route-handler,
 * metadata, interception or internal. Only pages are audited.
 *
 * @example
 * classifyRoute('/robots.txt', 'route') === 'metadata'
 */
export function classifyRoute(pattern, kind) {
	if (INTERNAL_PATTERNS.has(pattern)) return 'internal'
	if (
		pattern.split('/').some(segment => INTERCEPTION_SEGMENT.test(segment))
	) {
		return 'interception'
	}
	if (pattern === '/api' || pattern.startsWith('/api/')) return 'api'
	const last = pattern.split('/').filter(Boolean).at(-1) ?? ''
	if (METADATA_SEGMENT.test(last)) return 'metadata'
	if (kind === 'route') return 'route-handler'
	return 'page'
}

/**
 * @name parseAppPathKey
 * @description Splits an app-path-routes-manifest key into its route kind,
 * route groups and parallel route slots.
 *
 * @example
 * parseAppPathKey('/(shop)/@modal/cart/page').slots[0] === 'modal'
 */
export function parseAppPathKey(key) {
	const segments = key.split('/').filter(Boolean)
	const last = segments.at(-1)
	const kind = last === 'route' ? 'route' : 'page'
	const groups = []
	const slots = []
	for (const segment of segments.slice(0, -1)) {
		if (GROUP_SEGMENT.test(segment)) groups.push(segment.slice(1, -1))
		else if (segment.startsWith('@')) slots.push(segment.slice(1))
	}
	return { kind, groups, slots }
}

function renderingFromMode(mode) {
	if (mode === 'STATIC') return 'static'
	if (mode === 'PARTIALLY_STATIC') return 'partially-static'
	return 'static'
}

function describeRendering(pattern, prerender, isDynamic) {
	const routes = prerender?.routes ?? {}
	const dynamicRoutes = prerender?.dynamicRoutes ?? {}
	if (!isDynamic && routes[pattern]) {
		const entry = routes[pattern]
		return {
			rendering: renderingFromMode(entry.renderingMode),
			revalidateSeconds: entry.initialRevalidateSeconds ?? null
		}
	}
	if (isDynamic && dynamicRoutes[pattern]) {
		const entry = dynamicRoutes[pattern]
		return {
			rendering: renderingFromMode(entry.renderingMode),
			revalidateSeconds: null,
			fallback:
				entry.fallback === null
					? 'blocking-or-404'
					: entry.fallback === false
						? 'none'
						: 'fallback-shell'
		}
	}
	return {
		rendering: prerender ? 'dynamic' : 'unknown',
		revalidateSeconds: null
	}
}

function prerenderedPathsFor(pattern, prerender) {
	return Object.entries(prerender?.routes ?? {})
		.filter(
			([routePath, entry]) =>
				entry.srcRoute === pattern && routePath !== pattern
		)
		.map(([routePath]) => routePath)
		.sort()
}

async function readMiddleware(distDir, projectRoot) {
	const edge = await readJson(
		path.join(distDir, 'server', 'middleware-manifest.json'),
		null
	)
	const functionsConfig = await readJson(
		path.join(distDir, 'server', 'functions-config-manifest.json'),
		null
	)
	const fileName = [
		'src/proxy.ts',
		'src/proxy.js',
		'proxy.ts',
		'proxy.js'
	].some(file => existsSync(path.join(projectRoot, file)))
		? 'proxy'
		: 'middleware'

	const edgeEntry = edge?.middleware?.['/']
	if (edgeEntry) {
		return {
			present: true,
			file: fileName,
			runtime: 'edge',
			matchers: (edgeEntry.matchers ?? []).map(matcher => ({
				source: matcher.originalSource ?? null,
				regexp: matcher.regexp
			}))
		}
	}
	const nodeEntry = functionsConfig?.functions?.['/_middleware']
	if (nodeEntry) {
		return {
			present: true,
			file: fileName,
			runtime: nodeEntry.runtime ?? 'nodejs',
			matchers: (nodeEntry.matchers ?? []).map(matcher => ({
				source: matcher.originalSource ?? null,
				regexp: matcher.regexp
			}))
		}
	}
	return { present: false, file: null, runtime: null, matchers: [] }
}

function runtimesFor(edge, functionsConfig) {
	const runtimes = new Map()
	for (const [name, entry] of Object.entries(edge?.functions ?? {})) {
		const pattern =
			name.replace(/\/(page|route)$/, '').replace(/\/\([^)]+\)/g, '') ||
			'/'
		runtimes.set(pattern, { runtime: 'edge', name: entry.name ?? name })
	}
	for (const [name, entry] of Object.entries(
		functionsConfig?.functions ?? {}
	)) {
		if (name === '/_middleware') continue
		runtimes.set(name, {
			runtime: entry.runtime ?? 'nodejs',
			maxDuration: entry.maxDuration ?? null
		})
	}
	return runtimes
}

/**
 * @name readNextBuild
 * @description Reads the Next.js build manifests in <projectRoot>/.next and
 * returns every route the build knows about with its type, dynamic segments,
 * groups, parallel slots, rendering mode and prerendered example paths, plus
 * middleware and build identity. Throws when no build output exists.
 *
 * @example
 * const build = await readNextBuild('/repo')
 * build.routes.filter(route => route.type === 'page')
 */
export async function readNextBuild(projectRoot, distDirName = '.next') {
	const distDir = path.join(projectRoot, distDirName)
	const buildIdPath = path.join(distDir, 'BUILD_ID')
	if (!existsSync(buildIdPath)) {
		throw new Error(
			`No production build found at ${distDir}. Run the Next.js build first (or pass --build).`
		)
	}
	const buildId = (await readFile(buildIdPath, 'utf8')).trim()
	const builtAt = statSync(buildIdPath).mtime.toISOString()

	const appPathRoutes = await readJson(
		path.join(distDir, 'app-path-routes-manifest.json'),
		null
	)
	const pagesManifest = await readJson(
		path.join(distDir, 'server', 'pages-manifest.json'),
		null
	)
	const routesManifest = await readJson(
		path.join(distDir, 'routes-manifest.json'),
		null
	)
	const prerender = await readJson(
		path.join(distDir, 'prerender-manifest.json'),
		null
	)
	const edge = await readJson(
		path.join(distDir, 'server', 'middleware-manifest.json'),
		null
	)
	const functionsConfig = await readJson(
		path.join(distDir, 'server', 'functions-config-manifest.json'),
		null
	)
	const runtimes = runtimesFor(edge, functionsConfig)

	const records = new Map()

	function upsert(pattern, router, kind, extra) {
		const key = `${router}:${pattern}`
		const existing = records.get(key)
		if (existing) {
			for (const group of extra.groups)
				if (!existing.groups.includes(group))
					existing.groups.push(group)
			for (const slot of extra.slots)
				if (!existing.parallelSlots.includes(slot))
					existing.parallelSlots.push(slot)
			existing.sourceKeys.push(extra.sourceKey)
			return
		}
		const params = parseDynamicSegments(pattern)
		const type = classifyRoute(pattern, kind)
		const isDynamic = params.length > 0
		records.set(key, {
			pattern,
			router,
			type,
			dynamic: isDynamic,
			params,
			groups: [...extra.groups],
			parallelSlots: [...extra.slots],
			sourceKeys: [extra.sourceKey],
			...describeRendering(pattern, prerender, isDynamic),
			prerenderedPaths: isDynamic
				? prerenderedPathsFor(pattern, prerender)
				: [],
			runtime: runtimes.get(pattern)?.runtime ?? null
		})
	}

	for (const [key, pattern] of Object.entries(appPathRoutes ?? {})) {
		const { kind, groups, slots } = parseAppPathKey(key)
		upsert(pattern, 'app', kind, { groups, slots, sourceKey: key })
	}

	for (const pattern of Object.keys(pagesManifest ?? {})) {
		const kind =
			pattern === '/api' || pattern.startsWith('/api/') ? 'route' : 'page'
		upsert(pattern, 'pages', kind, {
			groups: [],
			slots: [],
			sourceKey: pattern
		})
	}

	const knownPatterns = new Set(
		[...records.values()].map(record => record.pattern)
	)
	const manifestOnly = [
		...(routesManifest?.staticRoutes ?? []),
		...(routesManifest?.dynamicRoutes ?? [])
	]
		.map(entry => entry.page)
		.filter(pattern => pattern && !knownPatterns.has(pattern))
	for (const pattern of manifestOnly) {
		upsert(pattern, 'unknown', 'page', {
			groups: [],
			slots: [],
			sourceKey: pattern
		})
	}

	const routes = [...records.values()].sort((left, right) =>
		left.pattern.localeCompare(right.pattern)
	)

	return {
		distDir,
		buildId,
		builtAt,
		router: {
			app: Boolean(
				appPathRoutes && Object.keys(appPathRoutes).length > 0
			),
			pages: routes.some(
				route => route.router === 'pages' && route.type !== 'internal'
			)
		},
		basePath: routesManifest?.basePath ?? '',
		i18n: routesManifest?.i18n ?? null,
		redirectCount: routesManifest?.redirects?.length ?? 0,
		middleware: await readMiddleware(distDir, projectRoot),
		routes
	}
}

/**
 * @name readBundleStats
 * @description Reads per-route First Load JS from the build. Prefers
 * .next/diagnostics/route-bundle-stats.json (Next 16+); falls back to the
 * pages router build-manifest. Gzip sizes are computed by perf-baseline from
 * the chunk files on disk and labelled as such.
 *
 * @example
 * const stats = await readBundleStats('/repo')
 * stats.routes['/blog'].firstLoadJsGzipBytes
 */
export async function readBundleStats(projectRoot, distDirName = '.next') {
	const distDir = path.join(projectRoot, distDirName)
	const routeStats = await readJson(
		path.join(distDir, 'diagnostics', 'route-bundle-stats.json'),
		null
	)
	const gzipCache = new Map()

	async function chunkSizes(chunkPaths) {
		let raw = 0
		let gzip = 0
		let missing = 0
		for (const chunkPath of chunkPaths) {
			const absolute = path.isAbsolute(chunkPath)
				? chunkPath
				: path.join(projectRoot, chunkPath)
			if (!gzipCache.has(absolute)) {
				if (!existsSync(absolute)) {
					gzipCache.set(absolute, null)
				} else {
					const contents = await readFile(absolute)
					gzipCache.set(absolute, {
						raw: contents.length,
						gzip: gzipSync(contents, { level: 9 }).length
					})
				}
			}
			const size = gzipCache.get(absolute)
			if (!size) {
				missing += 1
				continue
			}
			raw += size.raw
			gzip += size.gzip
		}
		return { raw, gzip, missing }
	}

	const routes = {}
	if (Array.isArray(routeStats)) {
		for (const entry of routeStats) {
			const sizes = await chunkSizes(entry.firstLoadChunkPaths ?? [])
			routes[entry.route] = {
				firstLoadJsBytes:
					entry.firstLoadUncompressedJsBytes ?? sizes.raw,
				firstLoadJsGzipBytes: sizes.missing === 0 ? sizes.gzip : null,
				chunkCount: (entry.firstLoadChunkPaths ?? []).length,
				missingChunks: sizes.missing
			}
		}
		return {
			source: '.next/diagnostics/route-bundle-stats.json',
			gzipSource: 'computed by perf-baseline (gzip level 9)',
			routes
		}
	}

	const buildManifest = await readJson(
		path.join(distDir, 'build-manifest.json'),
		null
	)
	if (buildManifest?.pages) {
		const shared = buildManifest.pages['/_app'] ?? []
		for (const [pattern, files] of Object.entries(buildManifest.pages)) {
			if (pattern.startsWith('/_')) continue
			const chunks = [...new Set([...shared, ...files])]
				.filter(file => file.endsWith('.js'))
				.map(file => path.join(distDir, file))
			const sizes = await chunkSizes(chunks)
			routes[pattern] = {
				firstLoadJsBytes: sizes.raw,
				firstLoadJsGzipBytes: sizes.missing === 0 ? sizes.gzip : null,
				chunkCount: chunks.length,
				missingChunks: sizes.missing
			}
		}
		return {
			source: '.next/build-manifest.json (pages router)',
			gzipSource: 'computed by perf-baseline (gzip level 9)',
			routes
		}
	}

	return { source: null, gzipSource: null, routes }
}
