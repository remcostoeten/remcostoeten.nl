import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { compareSummaries } from '../../src/report/compare.mjs'
import {
	METRICS_BY_KEY,
	classifyChange,
	formatDelta,
	formatMetric,
	formatPercent
} from '../../src/report/metrics.mjs'
import { validateSummary } from '../../src/report/summary.mjs'

function device(metrics, status = 'complete', failedAuditIds = {}) {
	return {
		status,
		runsAttempted: 3,
		runsSucceeded: status === 'failed' ? 0 : 3,
		metrics,
		failedAuditIds,
		error: status === 'failed' ? 'HTTP 500' : null
	}
}

function summary(name, routes, extra = {}) {
	return {
		schemaVersion: 1,
		tool: 'perf-baseline',
		name,
		status: 'complete',
		createdAt: '2026-12-01T00:00:00.000Z',
		project: {
			git: { commit: `${name}-commit`, branch: 'main', dirty: false }
		},
		settings: {
			baseUrl: 'http://localhost:3000',
			devices: ['mobile', 'desktop'],
			repeat: 3,
			throttlingMethod: 'simulate',
			lighthouseVersion: '13.7.0',
			chromeVersion: 'Chrome 157',
			machine: { cpuModel: 'Test CPU' }
		},
		routes,
		...extra
	}
}

const before = summary('before', [
	{
		path: '/',
		devices: {
			mobile: device(
				{
					performance: 70,
					lcp: 3000,
					fcp: 1500,
					cls: 0.1,
					tbt: 400,
					speedIndex: 3000,
					jsBytes: 500000,
					totalBytes: 900000
				},
				'complete',
				{ accessibility: ['color-contrast'] }
			),
			desktop: device({
				performance: 95,
				lcp: 900,
				fcp: 500,
				cls: 0.01,
				tbt: 20,
				speedIndex: 900,
				jsBytes: 500000,
				totalBytes: 900000
			})
		}
	},
	{
		path: '/pricing',
		devices: {
			mobile: device({
				performance: 90,
				lcp: 1500,
				fcp: 1000,
				cls: 0,
				tbt: 0,
				speedIndex: 1500,
				jsBytes: 300000,
				totalBytes: 600000
			}),
			desktop: device({
				performance: 100,
				lcp: 400,
				fcp: 300,
				cls: 0,
				tbt: 0,
				speedIndex: 500,
				jsBytes: 300000,
				totalBytes: 600000
			})
		}
	},
	{
		path: '/old',
		devices: {
			mobile: device({ performance: 50, lcp: 5000 }),
			desktop: device({ performance: 80, lcp: 1500 })
		}
	},
	{
		path: '/broken',
		devices: { mobile: device({}, 'failed'), desktop: device({}, 'failed') }
	}
])

const after = summary('after', [
	{
		path: '/',
		devices: {
			mobile: device(
				{
					performance: 85,
					lcp: 2000,
					fcp: 1490,
					cls: 0.02,
					tbt: 100,
					speedIndex: 2500,
					jsBytes: 400000,
					totalBytes: 800000
				},
				'complete',
				{ bestPractices: ['errors-in-console'] }
			),
			desktop: device({
				performance: 96,
				lcp: 940,
				fcp: 500,
				cls: 0.01,
				tbt: 0,
				speedIndex: 900,
				jsBytes: 400000,
				totalBytes: 800000
			})
		}
	},
	{
		path: '/pricing',
		devices: {
			mobile: device({
				performance: 80,
				lcp: 2400,
				fcp: 1000,
				cls: 0.3,
				tbt: 250,
				speedIndex: 1500,
				jsBytes: 300000,
				totalBytes: 600000
			}),
			desktop: device({
				performance: 100,
				lcp: 400,
				fcp: 300,
				cls: 0,
				tbt: 0,
				speedIndex: 500,
				jsBytes: 300000,
				totalBytes: 600000
			})
		}
	},
	{
		path: '/new',
		devices: {
			mobile: device({ performance: 60, lcp: 4000 }),
			desktop: device({ performance: 90, lcp: 1000 })
		}
	},
	{
		path: '/broken',
		devices: { mobile: device({}, 'failed'), desktop: device({}, 'failed') }
	}
])

describe('classifyChange', () => {
	const lcp = METRICS_BY_KEY.get('lcp')
	const performance = METRICS_BY_KEY.get('performance')

	test('direction depends on the metric', () => {
		assert.equal(classifyChange(lcp, 3000, 2000), 'improved')
		assert.equal(classifyChange(lcp, 2000, 3000), 'regressed')
		assert.equal(classifyChange(performance, 70, 85), 'improved')
		assert.equal(classifyChange(performance, 85, 70), 'regressed')
	})

	test('changes inside the noise band are unchanged', () => {
		assert.equal(classifyChange(lcp, 2000, 2040), 'unchanged')
		assert.equal(classifyChange(lcp, 20000, 20500), 'unchanged')
		assert.equal(classifyChange(performance, 90, 91), 'unchanged')
		assert.equal(
			classifyChange(METRICS_BY_KEY.get('cls'), 0.1, 0.105),
			'unchanged'
		)
	})

	test('missing values are unavailable, zero values are compared', () => {
		assert.equal(classifyChange(lcp, null, 2000), 'unavailable')
		assert.equal(classifyChange(lcp, 2000, undefined), 'unavailable')
		assert.equal(
			classifyChange(METRICS_BY_KEY.get('tbt'), 0, 0),
			'unchanged'
		)
		assert.equal(
			classifyChange(METRICS_BY_KEY.get('tbt'), 0, 300),
			'regressed'
		)
	})
})

describe('formatting', () => {
	test('formats metrics, deltas and percentages', () => {
		assert.equal(formatMetric(METRICS_BY_KEY.get('lcp'), 1534), '1.53 s')
		assert.equal(formatMetric(METRICS_BY_KEY.get('tbt'), 120.4), '120 ms')
		assert.equal(
			formatMetric(METRICS_BY_KEY.get('jsBytes'), 2048),
			'2.0 KiB'
		)
		assert.equal(formatMetric(METRICS_BY_KEY.get('cls'), 0.1234), '0.123')
		assert.equal(formatMetric(METRICS_BY_KEY.get('lcp'), null), 'n/a')
		assert.equal(formatDelta(METRICS_BY_KEY.get('performance'), -4), '-4')
		assert.equal(formatDelta(METRICS_BY_KEY.get('lcp'), 250), '+250 ms')
		assert.equal(formatPercent(-12.345), '-12.3%')
		assert.equal(formatPercent(null), 'n/a')
	})
})

describe('compareSummaries', () => {
	const comparison = compareSummaries(before, after)

	test('compares route metrics per device with correct deltas and percentages', () => {
		const home = comparison.routes.find(route => route.path === '/')
		const lcp = home.devices.mobile.metrics.lcp
		assert.equal(lcp.before, 3000)
		assert.equal(lcp.after, 2000)
		assert.equal(lcp.delta, -1000)
		assert.ok(Math.abs(lcp.percent - -33.333) < 0.01)
		assert.equal(lcp.change, 'improved')
		assert.equal(home.devices.desktop.metrics.lcp.delta, 40)
		assert.equal(home.devices.desktop.metrics.lcp.change, 'unchanged')
	})

	test('handles zero baselines without inventing a percentage', () => {
		const pricing = comparison.routes.find(
			route => route.path === '/pricing'
		)
		const tbt = pricing.devices.mobile.metrics.tbt
		assert.equal(tbt.before, 0)
		assert.equal(tbt.after, 250)
		assert.equal(tbt.delta, 250)
		assert.equal(tbt.percent, null)
		assert.equal(tbt.change, 'regressed')
		const desktopTbt = pricing.devices.desktop.metrics.tbt
		assert.equal(desktopTbt.percent, 0)
		assert.equal(desktopTbt.change, 'unchanged')
	})

	test('marks missing metrics as unavailable', () => {
		const home = comparison.routes.find(route => route.path === '/')
		assert.equal(home.devices.mobile.metrics.tti.change, 'unavailable')
		assert.equal(home.devices.mobile.metrics.tti.delta, null)
	})

	test('detects new and removed routes', () => {
		assert.deepEqual(comparison.newRoutes, ['/new'])
		assert.deepEqual(comparison.removedRoutes, ['/old'])
		assert.equal(
			comparison.routes.find(route => route.path === '/new').presence,
			'new'
		)
		assert.equal(
			comparison.routes.find(route => route.path === '/old').devices
				.mobile.comparable,
			false
		)
	})

	test('overall values are medians across routes measured in both baselines, per device', () => {
		assert.equal(comparison.overall.mobile.pairedRoutes, 2)
		assert.equal(comparison.overall.mobile.metrics.performance.before, 80)
		assert.equal(comparison.overall.mobile.metrics.performance.after, 82.5)
		assert.equal(comparison.overall.mobile.metrics.lcp.before, 2250)
		assert.equal(comparison.overall.mobile.metrics.lcp.after, 2200)
		assert.equal(
			comparison.overall.mobile.metrics.lcp.medianRouteDelta,
			-50
		)
		assert.equal(
			comparison.overall.desktop.metrics.performance.before,
			97.5
		)
		assert.match(
			comparison.overall.mobile.aggregation,
			/median across 2 routes/
		)
	})

	test('ranks improvements and regressions by performance score change', () => {
		assert.deepEqual(
			comparison.highlights.improvements.map(
				entry => `${entry.path} ${entry.device}`
			),
			['/ mobile']
		)
		assert.deepEqual(
			comparison.highlights.regressions.map(
				entry => `${entry.path} ${entry.device}`
			),
			['/pricing mobile']
		)
	})

	test('lists slowest routes, largest JS and worst CLS from the after baseline', () => {
		assert.equal(comparison.highlights.slowestRoutes.mobile[0].path, '/new')
		assert.equal(
			comparison.highlights.largestJsPayloads.mobile[0].path,
			'/'
		)
		assert.equal(
			comparison.highlights.largestJsPayloads.mobile[0].before,
			500000
		)
		assert.equal(comparison.highlights.worstCls.mobile[0].path, '/pricing')
	})

	test('reports failed routes from both baselines', () => {
		const failed = comparison.highlights.failedRoutes.filter(
			entry => entry.path === '/broken'
		)
		assert.equal(failed.length, 4)
		assert.ok(failed.every(entry => entry.status === 'failed'))
		assert.equal(
			comparison.routes.find(route => route.path === '/broken').devices
				.mobile.comparable,
			false
		)
	})

	test('reports newly failing and fixed audits', () => {
		const home = comparison.routes.find(route => route.path === '/').devices
			.mobile.failedAudits
		assert.deepEqual(home.newlyFailing, {
			bestPractices: ['errors-in-console']
		})
		assert.deepEqual(home.fixed, { accessibility: ['color-contrast'] })
	})

	test('warns when settings differ and never mixes devices', () => {
		const changed = structuredClone(after)
		changed.settings.repeat = 5
		changed.settings.devices = ['mobile']
		const result = compareSummaries(before, changed)
		assert.deepEqual(result.devices, ['mobile'])
		assert.ok(
			result.warnings.some(warning => warning.includes('Repetitions'))
		)
		assert.equal(result.overall.desktop, undefined)
	})

	test('fixtures are valid summaries', () => {
		assert.deepEqual(validateSummary(before), [])
		assert.deepEqual(validateSummary(after), [])
	})
})
