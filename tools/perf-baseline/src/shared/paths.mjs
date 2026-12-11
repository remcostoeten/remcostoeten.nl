import { createHash } from 'node:crypto'
import path from 'node:path'

export const OUTPUT_DIRNAME = 'timings_refactor'
export const RESERVED_NAMES = new Set(['comparisons', '.archive', 'metadata'])
const MAX_FOLDER_LENGTH = 80

/**
 * @name validateBaselineName
 * @description Returns an error message when a baseline name is not a safe
 * single directory name, or null when it is valid.
 *
 * @example
 * validateBaselineName('before') === null
 * validateBaselineName('../x') === 'Baseline name ...'
 */
export function validateBaselineName(name) {
	if (typeof name !== 'string' || name.length === 0) {
		return 'Baseline name is required, for example --name before.'
	}
	if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(name)) {
		return `Baseline name "${name}" may only contain letters, digits, ".", "_" and "-", must start with a letter or digit and be at most 64 characters.`
	}
	if (RESERVED_NAMES.has(name.toLowerCase())) {
		return `Baseline name "${name}" is reserved.`
	}
	return null
}

function shortHash(value) {
	return createHash('sha1').update(value).digest('hex').slice(0, 8)
}

/**
 * @name routeToFolderName
 * @description Converts a URL path (with optional query) to a single
 * filesystem-safe folder name. The root path becomes "home" and nested
 * segments are joined with "__".
 *
 * @example
 * routeToFolderName('/') === 'home'
 * routeToFolderName('/blog/my post') === 'blog__my-post'
 */
export function routeToFolderName(routePath) {
	const [pathname, query = ''] = String(routePath).split('?')
	const segments = pathname
		.split('/')
		.filter(Boolean)
		.map(segment => sanitizeSegment(safeDecode(segment)))
		.filter(Boolean)
	let name = segments.length === 0 ? 'home' : segments.join('__')
	if (query) name += `__q-${sanitizeSegment(safeDecode(query))}`
	if (name.length > MAX_FOLDER_LENGTH) {
		name = `${name.slice(0, MAX_FOLDER_LENGTH - 9)}-${shortHash(routePath)}`
	}
	return name
}

function safeDecode(value) {
	try {
		return decodeURIComponent(value)
	} catch {
		return value
	}
}

function sanitizeSegment(segment) {
	return segment
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^A-Za-z0-9._-]+/g, '-')
		.replace(/-{2,}/g, '-')
		.replace(/^[-.]+|-+$/g, '')
}

/**
 * @name assignFolderNames
 * @description Maps every route path to a unique folder name. Paths whose
 * names collide (case-insensitively, so case-insensitive filesystems are safe)
 * all receive a hash suffix derived from the full path, which keeps names
 * stable between runs.
 *
 * @example
 * assignFolderNames(['/a b', '/a-b'])
 */
export function assignFolderNames(routePaths) {
	const unique = [...new Set(routePaths)]
	const byName = new Map()
	for (const routePath of unique) {
		const name = routeToFolderName(routePath)
		const key = name.toLowerCase()
		if (!byName.has(key)) byName.set(key, [])
		byName.get(key).push(routePath)
	}
	const result = new Map()
	for (const paths of byName.values()) {
		for (const routePath of paths) {
			const name = routeToFolderName(routePath)
			result.set(
				routePath,
				paths.length > 1 ? `${name}-${shortHash(routePath)}` : name
			)
		}
	}
	return result
}

/**
 * @name resolveOutputPaths
 * @description Builds every output path for a baseline below
 * <projectRoot>/timings_refactor.
 *
 * @example
 * resolveOutputPaths('/repo', 'before').summaries === '/repo/timings_refactor/before/summaries'
 */
export function resolveOutputPaths(projectRoot, name) {
	const root = path.join(projectRoot, OUTPUT_DIRNAME)
	const baseline = path.join(root, name)
	return {
		root,
		baseline,
		metadata: path.join(baseline, 'metadata'),
		routes: path.join(baseline, 'routes'),
		summaries: path.join(baseline, 'summaries'),
		logs: path.join(baseline, 'logs'),
		state: path.join(baseline, 'metadata', 'run-state.json'),
		archive: path.join(root, '.archive')
	}
}

/**
 * @name resolveComparisonDir
 * @description Returns the comparison output folder for two baselines.
 *
 * @example
 * resolveComparisonDir('/repo', 'before', 'after') === '/repo/timings_refactor/comparisons/before-vs-after'
 */
export function resolveComparisonDir(projectRoot, beforeName, afterName) {
	return path.join(
		projectRoot,
		OUTPUT_DIRNAME,
		'comparisons',
		`${beforeName}-vs-${afterName}`
	)
}
