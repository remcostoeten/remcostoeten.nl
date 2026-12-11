import { patternToRegExp } from './manifests.mjs'

const NOT_AUDITED_REASONS = {
	api: 'API endpoint, not an HTML page',
	'route-handler': 'Route handler, not an HTML page',
	metadata: 'Metadata route (robots, sitemap, icons, OG images)',
	internal: 'Next.js internal route',
	interception:
		'Interception route, only reachable through client-side navigation'
}

/**
 * @name globToRegExp
 * @description Converts an include or exclude glob to a RegExp. "*" matches
 * any characters including "/", and a trailing "/*" also matches the prefix
 * itself, so "/api/*" matches "/api" and "/api/a/b".
 *
 * @example
 * globToRegExp('/api/*').test('/api/auth/session') === true
 */
export function globToRegExp(glob) {
	const escape = text => text.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
	if (glob.endsWith('/*') && !glob.slice(0, -2).includes('*')) {
		return new RegExp(`^${escape(glob.slice(0, -2))}(?:/.*)?$`)
	}
	return new RegExp(`^${glob.split('*').map(escape).join('.*')}$`)
}

/**
 * @name matchesAny
 * @description True when a path matches any of the globs.
 *
 * @example
 * matchesAny('/admin/users', ['/admin/*']) === true
 */
export function matchesAny(routePath, globs) {
	const pathname = routePath.split('?')[0]
	return globs.find(glob => globToRegExp(glob).test(pathname)) ?? null
}

/**
 * @name normalizeRoutePath
 * @description Normalizes a path or same-origin URL to "/path?query". Throws
 * for URLs on another origin and for values that are not paths.
 *
 * @example
 * normalizeRoutePath('http://localhost:3000/blog/?a=1', 'http://localhost:3000') === '/blog?a=1'
 */
export function normalizeRoutePath(input, baseUrl) {
	const raw = String(input).trim()
	let url
	if (/^https?:\/\//i.test(raw)) {
		url = new URL(raw)
		const base = new URL(baseUrl)
		if (url.origin !== base.origin) {
			throw new Error(
				`Route ${raw} is on ${url.origin}, not on the base URL ${base.origin}.`
			)
		}
	} else if (raw.startsWith('/')) {
		url = new URL(raw, 'http://placeholder.local')
	} else {
		throw new Error(`Route "${raw}" must start with "/" or be a full URL.`)
	}
	let pathname = url.pathname
	if (pathname.length > 1) pathname = pathname.replace(/\/+$/, '')
	return pathname + url.search
}

/**
 * @name parseRoutesFile
 * @description Parses a routes text file: one path or URL per line, blank
 * lines and lines starting with "#" are ignored.
 *
 * @example
 * parseRoutesFile('/\n# comment\n/pricing\n').length === 2
 */
export function parseRoutesFile(text) {
	return text
		.split(/\r?\n/)
		.map(line => line.trim())
		.filter(line => line && !line.startsWith('#'))
}

function containsPatternSyntax(routePath) {
	return /\[[^\]]*\]/.test(routePath.split('?')[0])
}

function buildMatcher(routes) {
	const pages = routes.filter(route => route.type === 'page')
	const staticPages = new Map(
		pages
			.filter(route => !route.dynamic)
			.map(route => [route.pattern, route])
	)
	const dynamicPages = pages
		.filter(route => route.dynamic)
		.map(route => ({ route, regex: patternToRegExp(route.pattern) }))
		.sort(
			(left, right) => specificity(right.route) - specificity(left.route)
		)
	const others = routes
		.filter(route => route.type !== 'page')
		.map(route => ({ route, regex: patternToRegExp(route.pattern) }))

	return function match(routePath) {
		const pathname = routePath.split('?')[0]
		if (staticPages.has(pathname)) return staticPages.get(pathname)
		const other = others.find(entry => entry.regex.test(pathname))
		if (other && !other.route.dynamic) return other.route
		const dynamic = dynamicPages.find(entry => entry.regex.test(pathname))
		if (dynamic) return dynamic.route
		return other?.route ?? null
	}
}

function specificity(route) {
	return route.pattern.split('/').reduce((score, segment) => {
		if (!segment) return score
		if (segment.startsWith('[[')) return score + 1
		if (segment.startsWith('[...')) return score + 2
		if (segment.startsWith('[')) return score + 3
		return score + 4
	}, 0)
}

function optionalCatchAllBase(pattern) {
	const index = pattern.indexOf('/[[...')
	if (index === -1) return null
	const base = pattern.slice(0, index)
	return base === '' ? '/' : base
}

/**
 * @name resolveRoutes
 * @description Combines build-manifest discovery, config routes, dynamic
 * route examples, a routes file and --route flags into the list of concrete
 * paths to audit. Reports dynamic routes without examples as unresolved,
 * non-page routes as not audited and excluded paths with the matching rule.
 *
 * @example
 * const plan = resolveRoutes({ build, config, explicitRoutes: [] })
 * plan.targets.map(target => target.path)
 */
export function resolveRoutes({ build, config, explicitRoutes }) {
	const buildRoutes = build?.routes ?? []
	const match = buildMatcher(buildRoutes)
	const candidates = new Map()
	const unresolved = []
	const excluded = []
	const notAudited = []
	const invalid = []
	const explicit = explicitRoutes.length > 0

	function add(rawPath, source) {
		let routePath
		try {
			routePath = normalizeRoutePath(rawPath, config.baseUrl)
		} catch (error) {
			invalid.push({ input: rawPath, source, reason: error.message })
			return
		}
		if (containsPatternSyntax(routePath)) {
			unresolved.push({
				pattern: routePath,
				reason: `"${routePath}" is a route pattern, not a URL. Add concrete paths for it under dynamicRoutes.`,
				source
			})
			return
		}
		const existing = candidates.get(routePath)
		if (existing) {
			if (!existing.sources.includes(source))
				existing.sources.push(source)
			return
		}
		candidates.set(routePath, { path: routePath, sources: [source] })
	}

	if (explicit) {
		for (const entry of explicitRoutes) add(entry.path, entry.source)
	} else {
		if (config.autoDiscover && build) {
			for (const route of buildRoutes) {
				if (route.type !== 'page') {
					notAudited.push({
						pattern: route.pattern,
						type: route.type,
						reason: NOT_AUDITED_REASONS[route.type]
					})
					continue
				}
				if (!route.dynamic) {
					add(route.pattern, 'build-manifest')
					continue
				}
				const configured = config.dynamicRoutes[route.pattern] ?? []
				const limit = config.maxExamplesPerDynamicRoute
				const prerendered =
					limit === null
						? route.prerenderedPaths
						: route.prerenderedPaths.slice(0, limit)
				const base = optionalCatchAllBase(route.pattern)
				for (const example of configured)
					add(example, 'config-dynamic-example')
				for (const example of prerendered)
					add(example, 'prerender-manifest')
				if (base) add(base, 'optional-catch-all-base')
				if (
					configured.length + prerendered.length + (base ? 1 : 0) ===
					0
				) {
					const excludeRule = matchesAny(
						route.pattern,
						config.exclude
					)
					if (excludeRule) {
						excluded.push({
							path: route.pattern,
							rule: `exclude "${excludeRule}" (dynamic route without examples)`
						})
						continue
					}
					unresolved.push({
						pattern: route.pattern,
						reason:
							route.prerenderedPaths.length > 0 && limit === 0
								? 'maxExamplesPerDynamicRoute is 0 and no examples are configured.'
								: 'Dynamic route without prerendered paths or configured examples. Add example paths under dynamicRoutes in perf-baseline.config.json.',
						source: 'build-manifest'
					})
				}
			}
		} else if (config.autoDiscover && !build) {
			for (const [pattern, examples] of Object.entries(
				config.dynamicRoutes
			)) {
				for (const example of examples)
					add(example, 'config-dynamic-example')
				if (examples.length === 0) {
					unresolved.push({
						pattern,
						reason: 'No example paths configured.',
						source: 'config'
					})
				}
			}
		}
		for (const route of config.routes) add(route, 'config')
	}

	const targets = []
	for (const candidate of candidates.values()) {
		const route = match(candidate.path)
		if (!explicit) {
			if (
				config.include.length > 0 &&
				!matchesAny(candidate.path, config.include)
			) {
				excluded.push({
					path: candidate.path,
					rule: 'not matched by include'
				})
				continue
			}
			const rule = matchesAny(candidate.path, config.exclude)
			if (rule) {
				excluded.push({
					path: candidate.path,
					rule: `exclude "${rule}"`
				})
				continue
			}
		}
		if (route && route.type !== 'page') {
			if (!explicit) {
				excluded.push({
					path: candidate.path,
					rule: `${route.type} route`
				})
				continue
			}
		}
		targets.push({
			path: candidate.path,
			pattern: route?.pattern ?? null,
			routeType: route?.type ?? 'unknown',
			sources: candidate.sources,
			rendering: route?.rendering ?? 'unknown',
			inBuildManifest: Boolean(route),
			middleware: matchesMiddleware(candidate.path, build?.middleware),
			useAuth:
				Boolean(config.auth.storageState) &&
				Boolean(matchesAny(candidate.path, config.auth.applyTo))
		})
	}

	targets.sort((left, right) => {
		if (left.path === '/') return -1
		if (right.path === '/') return 1
		return left.path.localeCompare(right.path)
	})

	return { targets, unresolved, excluded, notAudited, invalid }
}

function matchesMiddleware(routePath, middleware) {
	if (!middleware?.present) return false
	const pathname = routePath.split('?')[0]
	if (middleware.matchers.length === 0) return true
	return middleware.matchers.some(matcher => {
		try {
			return new RegExp(matcher.regexp).test(pathname)
		} catch {
			return false
		}
	})
}
