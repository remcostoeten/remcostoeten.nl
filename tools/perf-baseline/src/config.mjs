import { existsSync } from 'node:fs'
import path from 'node:path'
import { readJson } from './shared/fs.mjs'

export const CONFIG_FILENAME = 'perf-baseline.config.json'

export const DEFAULT_CONFIG = Object.freeze({
	baseUrl: 'http://localhost:3000',
	autoDiscover: true,
	routes: [],
	include: [],
	exclude: ['/api/*', '/_next/*'],
	dynamicRoutes: {},
	maxExamplesPerDynamicRoute: null,
	devices: ['mobile', 'desktop'],
	viewports: {
		mobile: {
			width: 390,
			height: 844,
			deviceScaleFactor: 3,
			isMobile: true,
			hasTouch: true,
			userAgent: null
		},
		desktop: {
			width: 1440,
			height: 900,
			deviceScaleFactor: 1,
			isMobile: false,
			hasTouch: false,
			userAgent: null
		}
	},
	repeat: 3,
	concurrency: 1,
	screenshots: {
		enabled: false,
		fullPage: true,
		viewport: true,
		afterScroll: false
	},
	har: {
		enabled: false,
		slowRequestMs: 1000
	},
	auth: {
		storageState: null,
		applyTo: ['*']
	},
	lighthouse: {
		enabled: true,
		throttlingMethod: 'simulate',
		mobile: { throttling: {}, screenEmulation: {} },
		desktop: { throttling: {}, screenEmulation: {} },
		saveTraces: 'median'
	},
	browserDiagnostics: {
		enabled: true,
		readySelector: null
	},
	interactions: {
		enabled: false,
		routes: {}
	},
	timeouts: {
		navigationMs: 60000,
		lighthouseMs: 180000,
		readinessMs: 15000,
		quietWindowMs: 500,
		serverStartMs: 90000
	},
	browser: {
		executablePath: null,
		headless: true,
		args: []
	},
	commands: {
		build: null,
		start: null
	}
})

const DEVICES = new Set(['mobile', 'desktop'])
const THROTTLING_METHODS = new Set(['simulate', 'devtools', 'provided'])
const TRACE_MODES = new Set(['median', 'all', 'none'])

function isPlainObject(value) {
	return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/**
 * @name mergeDeep
 * @description Merges plain objects recursively; arrays and scalars from the
 * override replace the base value.
 *
 * @example
 * mergeDeep({ a: { b: 1, c: 2 } }, { a: { c: 3 } }) === { a: { b: 1, c: 3 } }
 */
export function mergeDeep(base, override) {
	if (!isPlainObject(base) || !isPlainObject(override)) {
		return override === undefined ? base : override
	}
	const output = { ...base }
	for (const [key, value] of Object.entries(override)) {
		output[key] =
			isPlainObject(value) && isPlainObject(base[key])
				? mergeDeep(base[key], value)
				: value
	}
	return output
}

/**
 * @name loadConfigFile
 * @description Loads perf-baseline.config.json (or an explicit path) and
 * returns the parsed object plus the path it came from. A missing default
 * file yields an empty object; a missing explicit file is an error.
 *
 * @example
 * const { fileConfig, configPath } = await loadConfigFile('/repo', undefined)
 */
export async function loadConfigFile(projectRoot, explicitPath) {
	const configPath = explicitPath
		? path.resolve(explicitPath)
		: path.join(projectRoot, CONFIG_FILENAME)
	if (!existsSync(configPath)) {
		if (explicitPath)
			throw new Error(`Config file not found: ${configPath}`)
		return { fileConfig: {}, configPath: null }
	}
	const fileConfig = await readJson(configPath)
	if (!isPlainObject(fileConfig)) {
		throw new Error(`Config file must contain a JSON object: ${configPath}`)
	}
	return { fileConfig, configPath }
}

/**
 * @name resolveConfig
 * @description Merges defaults, the config file and CLI overrides, then
 * validates the result. Returns { config, errors, warnings }.
 *
 * @example
 * const { config, errors } = resolveConfig(fileConfig, { repeat: 5 }, '/repo')
 */
export function resolveConfig(fileConfig, cliOverrides, configDir) {
	const config = mergeDeep(
		mergeDeep(DEFAULT_CONFIG, fileConfig),
		cliOverrides
	)
	const errors = []
	const warnings = []

	const known = new Set([
		...Object.keys(DEFAULT_CONFIG),
		'$schema',
		'description'
	])
	for (const key of Object.keys(fileConfig)) {
		if (!known.has(key))
			warnings.push(`Unknown config key "${key}" is ignored.`)
	}

	try {
		const url = new URL(config.baseUrl)
		if (!['http:', 'https:'].includes(url.protocol)) {
			errors.push(`baseUrl must use http or https: ${config.baseUrl}`)
		}
		config.baseUrl = url.origin + url.pathname.replace(/\/+$/, '')
	} catch {
		errors.push(`baseUrl is not a valid URL: ${config.baseUrl}`)
	}

	if (
		!Number.isInteger(config.repeat) ||
		config.repeat < 1 ||
		config.repeat > 20
	) {
		errors.push(
			`repeat must be an integer between 1 and 20, got ${config.repeat}.`
		)
	} else if (config.repeat < 3) {
		warnings.push(
			`repeat is ${config.repeat}; medians from fewer than 3 runs are noisy.`
		)
	}

	if (
		!Number.isInteger(config.concurrency) ||
		config.concurrency < 1 ||
		config.concurrency > 8
	) {
		errors.push(
			`concurrency must be an integer between 1 and 8, got ${config.concurrency}.`
		)
	} else if (config.concurrency > 1 && config.lighthouse.enabled) {
		warnings.push(
			`concurrency is ${config.concurrency}; parallel Lighthouse runs compete for CPU and make timings less comparable.`
		)
	}

	if (!Array.isArray(config.devices) || config.devices.length === 0) {
		errors.push('devices must list at least one of "mobile" and "desktop".')
	} else {
		for (const device of config.devices) {
			if (!DEVICES.has(device)) errors.push(`Unknown device "${device}".`)
		}
	}

	for (const key of ['routes', 'include', 'exclude']) {
		if (
			!Array.isArray(config[key]) ||
			config[key].some(item => typeof item !== 'string')
		) {
			errors.push(`${key} must be an array of strings.`)
		}
	}

	if (!isPlainObject(config.dynamicRoutes)) {
		errors.push(
			'dynamicRoutes must be an object of route pattern to example paths.'
		)
	} else {
		for (const [pattern, examples] of Object.entries(
			config.dynamicRoutes
		)) {
			if (
				!Array.isArray(examples) ||
				examples.some(item => typeof item !== 'string')
			) {
				errors.push(
					`dynamicRoutes["${pattern}"] must be an array of paths.`
				)
			}
		}
	}

	if (
		config.maxExamplesPerDynamicRoute !== null &&
		(!Number.isInteger(config.maxExamplesPerDynamicRoute) ||
			config.maxExamplesPerDynamicRoute < 0)
	) {
		errors.push(
			'maxExamplesPerDynamicRoute must be null or a non-negative integer.'
		)
	}

	if (!THROTTLING_METHODS.has(config.lighthouse.throttlingMethod)) {
		errors.push(
			`lighthouse.throttlingMethod must be one of ${[...THROTTLING_METHODS].join(', ')}.`
		)
	}
	if (!TRACE_MODES.has(config.lighthouse.saveTraces)) {
		errors.push(
			`lighthouse.saveTraces must be one of ${[...TRACE_MODES].join(', ')}.`
		)
	}

	for (const device of DEVICES) {
		const viewport = config.viewports[device]
		if (
			!isPlainObject(viewport) ||
			!Number.isInteger(viewport.width) ||
			!Number.isInteger(viewport.height)
		) {
			errors.push(`viewports.${device} needs integer width and height.`)
		}
	}

	for (const [key, value] of Object.entries(config.timeouts)) {
		if (!Number.isFinite(value) || value <= 0)
			errors.push(`timeouts.${key} must be a positive number.`)
	}

	if (config.auth.storageState) {
		config.auth.storageState = path.resolve(
			configDir,
			config.auth.storageState
		)
		if (!existsSync(config.auth.storageState)) {
			errors.push(
				`auth.storageState file not found: ${config.auth.storageState}`
			)
		}
	}

	if (config.browser.executablePath) {
		config.browser.executablePath = path.resolve(
			configDir,
			config.browser.executablePath
		)
	}

	if (!config.lighthouse.enabled && !config.browserDiagnostics.enabled) {
		errors.push(
			'Both lighthouse.enabled and browserDiagnostics.enabled are false; nothing would be measured.'
		)
	}

	return { config, errors, warnings }
}
