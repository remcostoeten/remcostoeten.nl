import { isNumber } from '../shared/stats.mjs'

export const METRICS = [
	{
		key: 'performance',
		label: 'Performance',
		unit: 'score',
		better: 'higher',
		abs: 2,
		rel: 0
	},
	{
		key: 'accessibility',
		label: 'Accessibility',
		unit: 'score',
		better: 'higher',
		abs: 2,
		rel: 0
	},
	{
		key: 'bestPractices',
		label: 'Best practices',
		unit: 'score',
		better: 'higher',
		abs: 2,
		rel: 0
	},
	{
		key: 'seo',
		label: 'SEO',
		unit: 'score',
		better: 'higher',
		abs: 2,
		rel: 0
	},
	{ key: 'fcp', label: 'FCP', unit: 'ms', better: 'lower', abs: 50, rel: 5 },
	{ key: 'lcp', label: 'LCP', unit: 'ms', better: 'lower', abs: 50, rel: 5 },
	{
		key: 'cls',
		label: 'CLS',
		unit: 'unitless',
		better: 'lower',
		abs: 0.01,
		rel: 0
	},
	{ key: 'tbt', label: 'TBT', unit: 'ms', better: 'lower', abs: 50, rel: 5 },
	{
		key: 'speedIndex',
		label: 'Speed Index',
		unit: 'ms',
		better: 'lower',
		abs: 50,
		rel: 5
	},
	{ key: 'tti', label: 'TTI', unit: 'ms', better: 'lower', abs: 50, rel: 5 },
	{
		key: 'ttfb',
		label: 'Server response',
		unit: 'ms',
		better: 'lower',
		abs: 20,
		rel: 10
	},
	{
		key: 'totalBytes',
		label: 'Total transfer',
		unit: 'bytes',
		better: 'lower',
		abs: 1024,
		rel: 1
	},
	{
		key: 'jsBytes',
		label: 'JS transfer',
		unit: 'bytes',
		better: 'lower',
		abs: 1024,
		rel: 1
	},
	{
		key: 'cssBytes',
		label: 'CSS transfer',
		unit: 'bytes',
		better: 'lower',
		abs: 512,
		rel: 1
	},
	{
		key: 'imageBytes',
		label: 'Image transfer',
		unit: 'bytes',
		better: 'lower',
		abs: 1024,
		rel: 1
	},
	{
		key: 'requestCount',
		label: 'Requests',
		unit: 'count',
		better: 'lower',
		abs: 1,
		rel: 0
	},
	{
		key: 'domElements',
		label: 'DOM elements',
		unit: 'count',
		better: 'lower',
		abs: 10,
		rel: 2
	},
	{
		key: 'jsExecutionMs',
		label: 'JS execution',
		unit: 'ms',
		better: 'lower',
		abs: 50,
		rel: 5
	},
	{
		key: 'mainThreadMs',
		label: 'Main-thread work',
		unit: 'ms',
		better: 'lower',
		abs: 50,
		rel: 5
	}
]

export const METRICS_BY_KEY = new Map(
	METRICS.map(metric => [metric.key, metric])
)

export const HEADLINE_KEYS = [
	'performance',
	'lcp',
	'fcp',
	'cls',
	'tbt',
	'speedIndex',
	'jsBytes',
	'totalBytes'
]

/**
 * @name classifyChange
 * @description Classifies a before/after pair as improved, regressed,
 * unchanged (inside the metric's noise band) or unavailable (a side is
 * missing).
 *
 * @example
 * classifyChange(METRICS_BY_KEY.get('lcp'), 2000, 1500) === 'improved'
 */
export function classifyChange(metric, before, after) {
	if (!isNumber(before) || !isNumber(after)) return 'unavailable'
	const delta = after - before
	if (Math.abs(delta) < metric.abs) return 'unchanged'
	if (
		metric.rel > 0 &&
		before !== 0 &&
		(Math.abs(delta) / Math.abs(before)) * 100 < metric.rel
	) {
		return 'unchanged'
	}
	if (delta === 0) return 'unchanged'
	const better = metric.better === 'higher' ? delta > 0 : delta < 0
	return better ? 'improved' : 'regressed'
}

/**
 * @name formatMetric
 * @description Formats a metric value for display; null becomes "n/a".
 *
 * @example
 * formatMetric(METRICS_BY_KEY.get('lcp'), 1534) === '1.53 s'
 */
export function formatMetric(metric, value) {
	if (!isNumber(value)) return 'n/a'
	switch (metric.unit) {
		case 'score':
			return String(Math.round(value))
		case 'ms':
			return value >= 1000
				? `${(value / 1000).toFixed(2)} s`
				: `${Math.round(value)} ms`
		case 'unitless':
			return value.toFixed(3)
		case 'bytes':
			return formatBytes(value)
		default:
			return String(Math.round(value))
	}
}

/**
 * @name formatDelta
 * @description Formats a signed difference in the metric's unit.
 *
 * @example
 * formatDelta(METRICS_BY_KEY.get('performance'), -4) === '-4'
 */
export function formatDelta(metric, delta) {
	if (!isNumber(delta)) return 'n/a'
	const sign = delta > 0 ? '+' : delta < 0 ? '-' : '±'
	return `${sign}${formatMetric(metric, Math.abs(delta))}`
}

/**
 * @name formatPercent
 * @description Formats a percentage change. Null means the baseline was zero
 * or missing and has no defined percentage.
 *
 * @example
 * formatPercent(-12.345) === '-12.3%'
 */
export function formatPercent(percent) {
	if (!isNumber(percent)) return 'n/a'
	const sign = percent > 0 ? '+' : ''
	return `${sign}${percent.toFixed(1)}%`
}

/**
 * @name formatBytes
 * @description Formats bytes as B, KiB or MiB.
 *
 * @example
 * formatBytes(2048) === '2.0 KiB'
 */
export function formatBytes(bytes) {
	if (!isNumber(bytes)) return 'n/a'
	if (bytes < 1024) return `${Math.round(bytes)} B`
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`
	return `${(bytes / 1024 / 1024).toFixed(2)} MiB`
}
