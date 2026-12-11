import { median } from '../shared/stats.mjs'
import { METRICS } from './metrics.mjs'

export const SCHEMA_VERSION = 1
export const DEVICES = ['mobile', 'desktop']
const STATUSES = new Set([
	'complete',
	'partial',
	'failed',
	'skipped',
	'pending'
])

function deviceSummary(result) {
	if (!result)
		return {
			status: 'pending',
			metrics: {},
			runsAttempted: 0,
			runsSucceeded: 0
		}
	const lighthouse = result.lighthouse
	const browser =
		result.browser && !result.browser.error ? result.browser : null
	const representative = lighthouse?.representative
	const failedAudits = representative?.failedAudits ?? {}
	return {
		status: result.status,
		error: result.error ?? null,
		runsAttempted: lighthouse?.runsAttempted ?? 0,
		runsSucceeded: lighthouse?.runsSucceeded ?? 0,
		metrics: lighthouse?.median ?? {},
		failedAuditIds: Object.fromEntries(
			Object.entries(failedAudits).map(([category, audits]) => [
				category,
				audits.map(audit => audit.id)
			])
		),
		consoleErrorCount:
			representative?.browserWarnings?.consoleErrors?.length ?? null,
		deprecationCount:
			representative?.browserWarnings?.deprecations?.length ?? null,
		finalUrl: representative?.finalUrl ?? null,
		diagnostics: browser
			? {
					ttfbMs: browser.ttfbMs,
					domNodes: browser.probe?.domNodes ?? null,
					longTaskCount: browser.probe?.longTasks?.count ?? null,
					longTaskBlockingMs:
						browser.probe?.longTasks?.blockingMs ?? null,
					cls: browser.probe?.layoutShifts?.cls ?? null,
					scriptDurationMs:
						browser.cdpMetrics?.scriptDurationMs ?? null,
					jsHeapUsedBytes:
						browser.cdpMetrics?.jsHeapUsedBytes ?? null,
					consoleErrors: browser.console?.errors?.length ?? 0,
					unhandledExceptions:
						browser.unhandledExceptions?.length ?? 0,
					failedRequests: browser.requests?.failed?.length ?? 0,
					interactionMaxLatencyMs:
						browser.interactions?.maxLatencyMs ?? null
				}
			: null,
		browserError: result.browser?.error ?? null
	}
}

/**
 * @name buildSummary
 * @description Builds summary.json for a baseline from per-route device
 * results. Route values are medians across repeated Lighthouse runs; overall
 * values are medians across routes, computed per device and never mixed.
 *
 * @example
 * const summary = buildSummary({ name: 'before', status: 'complete', targets, results, meta })
 */
export function buildSummary({ name, status, targets, results, meta }) {
	const routes = targets.map(target => {
		const deviceResults = results.get(target.path) ?? {}
		const devices = {}
		for (const device of meta.settings.devices)
			devices[device] = deviceSummary(deviceResults[device])
		return {
			path: target.path,
			folder: target.folder,
			pattern: target.pattern,
			rendering: target.rendering,
			middleware: target.middleware,
			buildFirstLoadJsBytes: target.bundle?.firstLoadJsBytes ?? null,
			buildFirstLoadJsGzipBytes:
				target.bundle?.firstLoadJsGzipBytes ?? null,
			devices
		}
	})

	const overall = {}
	for (const device of meta.settings.devices) {
		const measured = routes
			.map(route => route.devices[device])
			.filter(
				entry =>
					entry &&
					(entry.status === 'complete' ||
						entry.status === 'partial') &&
					entry.runsSucceeded > 0
			)
		overall[device] = {
			routesMeasured: measured.length,
			aggregation: 'median across routes',
			medians: Object.fromEntries(
				METRICS.map(metric => [
					metric.key,
					median(measured.map(entry => entry.metrics[metric.key]))
				])
			)
		}
	}

	const counts = {
		targets: routes.length,
		complete: 0,
		partial: 0,
		failed: 0,
		skipped: 0,
		pending: 0
	}
	for (const route of routes) {
		for (const entry of Object.values(route.devices))
			counts[entry.status] = (counts[entry.status] ?? 0) + 1
	}

	return {
		schemaVersion: SCHEMA_VERSION,
		tool: 'perf-baseline',
		name,
		status,
		createdAt: meta.createdAt,
		updatedAt: new Date().toISOString(),
		project: meta.project,
		settings: meta.settings,
		aggregation:
			'Route values are medians across repeated Lighthouse runs per device. Overall values are medians across routes per device; mobile and desktop are never combined.',
		measurementType: 'lab',
		counts,
		routes,
		overall,
		unresolved: meta.unresolved,
		excluded: meta.excluded,
		notAuditedCount: meta.notAuditedCount
	}
}

/**
 * @name validateSummary
 * @description Checks a summary.json object against the expected shape and
 * returns a list of problems; an empty list means it is valid.
 *
 * @example
 * const problems = validateSummary(JSON.parse(text))
 */
export function validateSummary(summary) {
	const problems = []
	if (!summary || typeof summary !== 'object')
		return ['summary is not an object']
	if (summary.schemaVersion !== SCHEMA_VERSION)
		problems.push(`schemaVersion must be ${SCHEMA_VERSION}`)
	if (summary.tool !== 'perf-baseline')
		problems.push('tool must be "perf-baseline"')
	if (typeof summary.name !== 'string') problems.push('name must be a string')
	if (!Array.isArray(summary.routes)) {
		problems.push('routes must be an array')
		return problems
	}
	if (!Array.isArray(summary.settings?.devices))
		problems.push('settings.devices must be an array')
	const seen = new Set()
	summary.routes.forEach((route, index) => {
		if (typeof route.path !== 'string' || !route.path.startsWith('/'))
			problems.push(`routes[${index}].path is invalid`)
		if (seen.has(route.path))
			problems.push(`routes[${index}].path "${route.path}" is duplicated`)
		seen.add(route.path)
		if (!route.devices || typeof route.devices !== 'object') {
			problems.push(`routes[${index}].devices is missing`)
			return
		}
		for (const [device, entry] of Object.entries(route.devices)) {
			if (!DEVICES.includes(device))
				problems.push(`routes[${index}] has unknown device "${device}"`)
			if (!STATUSES.has(entry.status))
				problems.push(
					`routes[${index}].devices.${device}.status "${entry.status}" is invalid`
				)
			for (const [key, value] of Object.entries(entry.metrics ?? {})) {
				if (
					value !== null &&
					(typeof value !== 'number' || !Number.isFinite(value))
				) {
					problems.push(
						`routes[${index}].devices.${device}.metrics.${key} must be a finite number or null`
					)
				}
			}
		}
	})
	return problems
}
