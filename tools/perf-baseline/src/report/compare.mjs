import { isNumber, median, percentChange } from '../shared/stats.mjs'
import { METRICS, classifyChange } from './metrics.mjs'

const MEASURED = new Set(['complete', 'partial'])

function compareMetric(metric, before, after) {
	const hasBoth = isNumber(before) && isNumber(after)
	return {
		before: isNumber(before) ? before : null,
		after: isNumber(after) ? after : null,
		delta: hasBoth ? after - before : null,
		percent: hasBoth ? percentChange(before, after) : null,
		change: classifyChange(metric, before, after)
	}
}

function settingsWarnings(before, after) {
	const warnings = []
	const pairs = [
		['baseUrl', 'Base URL'],
		['repeat', 'Repetitions'],
		['throttlingMethod', 'Lighthouse throttling method'],
		['lighthouseVersion', 'Lighthouse version'],
		['chromeVersion', 'Chrome version']
	]
	for (const [key, label] of pairs) {
		const left = before.settings?.[key] ?? null
		const right = after.settings?.[key] ?? null
		if (JSON.stringify(left) !== JSON.stringify(right)) {
			warnings.push(
				`${label} differs: ${JSON.stringify(left)} before, ${JSON.stringify(right)} after.`
			)
		}
	}
	const beforeCpu = before.settings?.machine?.cpuModel
	const afterCpu = after.settings?.machine?.cpuModel
	if (beforeCpu && afterCpu && beforeCpu !== afterCpu) {
		warnings.push(
			`Measured on different CPUs (${beforeCpu} vs ${afterCpu}); timings are not directly comparable.`
		)
	}
	if (before.status !== 'complete')
		warnings.push(`Baseline "${before.name}" is ${before.status}.`)
	if (after.status !== 'complete')
		warnings.push(`Baseline "${after.name}" is ${after.status}.`)
	return warnings
}

function topBy(entries, valueOf, count = 5) {
	return entries
		.filter(entry => isNumber(valueOf(entry)))
		.sort((left, right) => valueOf(right) - valueOf(left))
		.slice(0, count)
}

/**
 * @name compareSummaries
 * @description Compares two baseline summaries route by route and device by
 * device (mobile with mobile, desktop with desktop). Reports per-metric
 * deltas, percentage changes with zero handling, noise-aware
 * classification, new and removed routes, overall medians over routes
 * measured in both baselines and the biggest movers.
 *
 * @example
 * const comparison = compareSummaries(beforeSummary, afterSummary)
 * comparison.highlights.regressions
 */
export function compareSummaries(before, after) {
	const devices = before.settings.devices.filter(device =>
		after.settings.devices.includes(device)
	)
	const beforeRoutes = new Map(
		before.routes.map(route => [route.path, route])
	)
	const afterRoutes = new Map(after.routes.map(route => [route.path, route]))
	const allPaths = [
		...new Set([...beforeRoutes.keys(), ...afterRoutes.keys()])
	].sort()

	const routes = []
	const pairs = []
	for (const routePath of allPaths) {
		const left = beforeRoutes.get(routePath)
		const right = afterRoutes.get(routePath)
		const presence = left && right ? 'both' : left ? 'removed' : 'new'
		const deviceComparisons = {}
		for (const device of devices) {
			const beforeDevice = left?.devices?.[device] ?? null
			const afterDevice = right?.devices?.[device] ?? null
			const metrics = Object.fromEntries(
				METRICS.map(metric => [
					metric.key,
					compareMetric(
						metric,
						beforeDevice?.metrics?.[metric.key],
						afterDevice?.metrics?.[metric.key]
					)
				])
			)
			const comparable = Boolean(
				beforeDevice &&
				afterDevice &&
				MEASURED.has(beforeDevice.status) &&
				MEASURED.has(afterDevice.status)
			)
			deviceComparisons[device] = {
				beforeStatus: beforeDevice?.status ?? 'missing',
				afterStatus: afterDevice?.status ?? 'missing',
				comparable,
				beforeRuns: beforeDevice?.runsSucceeded ?? 0,
				afterRuns: afterDevice?.runsSucceeded ?? 0,
				metrics,
				failedAudits: {
					newlyFailing: diffIds(
						beforeDevice?.failedAuditIds,
						afterDevice?.failedAuditIds
					),
					fixed: diffIds(
						afterDevice?.failedAuditIds,
						beforeDevice?.failedAuditIds
					)
				}
			}
			if (comparable)
				pairs.push({
					path: routePath,
					device,
					metrics,
					beforeDevice,
					afterDevice
				})
		}
		routes.push({ path: routePath, presence, devices: deviceComparisons })
	}

	const overall = {}
	for (const device of devices) {
		const devicePairs = pairs.filter(pair => pair.device === device)
		overall[device] = {
			pairedRoutes: devicePairs.length,
			aggregation: `median across ${devicePairs.length} routes measured in both baselines`,
			metrics: Object.fromEntries(
				METRICS.map(metric => {
					const beforeMedian = median(
						devicePairs.map(pair => pair.metrics[metric.key].before)
					)
					const afterMedian = median(
						devicePairs.map(pair => pair.metrics[metric.key].after)
					)
					return [
						metric.key,
						{
							...compareMetric(metric, beforeMedian, afterMedian),
							medianRouteDelta: median(
								devicePairs.map(
									pair => pair.metrics[metric.key].delta
								)
							)
						}
					]
				})
			)
		}
	}

	const performancePairs = pairs.filter(pair =>
		isNumber(pair.metrics.performance.delta)
	)
	const byPerformance = (left, right) =>
		right.metrics.performance.delta - left.metrics.performance.delta ||
		(left.metrics.lcp.percent ?? 0) - (right.metrics.lcp.percent ?? 0)
	const describe = pair => ({
		path: pair.path,
		device: pair.device,
		performance: pair.metrics.performance,
		lcp: pair.metrics.lcp,
		tbt: pair.metrics.tbt,
		cls: pair.metrics.cls
	})
	const improvements = performancePairs
		.filter(pair => pair.metrics.performance.change === 'improved')
		.sort(byPerformance)
		.slice(0, 5)
		.map(describe)
	const regressions = performancePairs
		.filter(pair => pair.metrics.performance.change === 'regressed')
		.sort((left, right) => byPerformance(right, left))
		.slice(0, 5)
		.map(describe)

	const afterEntries = []
	for (const route of after.routes) {
		for (const device of devices) {
			const entry = route.devices?.[device]
			if (entry && MEASURED.has(entry.status)) {
				const beforeEntry = beforeRoutes.get(route.path)?.devices?.[
					device
				]
				afterEntries.push({
					path: route.path,
					device,
					metrics: entry.metrics,
					before: beforeEntry?.metrics ?? null
				})
			}
		}
	}
	const ranked = key =>
		Object.fromEntries(
			devices.map(device => [
				device,
				topBy(
					afterEntries.filter(entry => entry.device === device),
					entry => entry.metrics[key]
				).map(entry => ({
					path: entry.path,
					after: entry.metrics[key],
					before: entry.before?.[key] ?? null
				}))
			])
		)

	const failedRoutes = []
	for (const [baseline, summary] of [
		['before', before],
		['after', after]
	]) {
		for (const route of summary.routes) {
			for (const [device, entry] of Object.entries(route.devices ?? {})) {
				if (
					entry.status === 'failed' ||
					entry.status === 'skipped' ||
					entry.status === 'partial' ||
					entry.status === 'pending'
				) {
					failedRoutes.push({
						baseline,
						path: route.path,
						device,
						status: entry.status,
						error: entry.error ?? null
					})
				}
			}
		}
	}

	const tally = {}
	for (const key of ['performance', 'lcp', 'cls', 'tbt', 'jsBytes']) {
		tally[key] = { improved: 0, regressed: 0, unchanged: 0, unavailable: 0 }
		for (const pair of pairs) tally[key][pair.metrics[key].change] += 1
	}

	return {
		schemaVersion: 1,
		tool: 'perf-baseline',
		generatedAt: new Date().toISOString(),
		before: describeBaseline(before),
		after: describeBaseline(after),
		devices,
		noiseBands: Object.fromEntries(
			METRICS.map(metric => [
				metric.key,
				{
					abs: metric.abs,
					relPercent: metric.rel,
					better: metric.better
				}
			])
		),
		aggregation:
			'Per route: medians of repeated runs in each baseline. Overall: medians across routes measured in both baselines, per device. Scores are never averaged and devices are never mixed.',
		warnings: settingsWarnings(before, after),
		newRoutes: allPaths.filter(routePath => !beforeRoutes.has(routePath)),
		removedRoutes: allPaths.filter(
			routePath => !afterRoutes.has(routePath)
		),
		tally,
		overall,
		highlights: {
			improvements,
			regressions,
			slowestRoutes: ranked('lcp'),
			largestJsPayloads: ranked('jsBytes'),
			worstCls: ranked('cls'),
			failedRoutes
		},
		routes
	}
}

function diffIds(base, other) {
	const result = {}
	for (const [category, ids] of Object.entries(other ?? {})) {
		const known = new Set(base?.[category] ?? [])
		const added = ids.filter(id => !known.has(id))
		if (added.length > 0) result[category] = added
	}
	return result
}

function describeBaseline(summary) {
	return {
		name: summary.name,
		status: summary.status,
		createdAt: summary.createdAt,
		commit: summary.project?.git?.commit ?? null,
		branch: summary.project?.git?.branch ?? null,
		dirty: summary.project?.git?.dirty ?? null,
		routes: summary.routes.length
	}
}
