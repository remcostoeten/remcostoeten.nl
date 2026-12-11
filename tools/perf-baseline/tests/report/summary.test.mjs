import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { buildSummary, validateSummary } from '../../src/report/summary.mjs'

function result(status, median, runsSucceeded = 3) {
	return {
		status,
		error: status === 'complete' ? null : 'something failed',
		lighthouse: {
			runsAttempted: 3,
			runsSucceeded,
			median,
			representative: {
				failedAudits: {
					accessibility: [{ id: 'color-contrast' }],
					seo: []
				},
				browserWarnings: { consoleErrors: [{}], deprecations: [] }
			}
		},
		browser: {
			ttfbMs: 20,
			probe: {
				domNodes: 500,
				longTasks: { count: 2, blockingMs: 40 },
				layoutShifts: { cls: 0.01 }
			},
			console: { errors: [] },
			requests: { failed: [] }
		}
	}
}

const meta = {
	createdAt: '2026-12-01T00:00:00.000Z',
	project: { name: 'app', git: { commit: 'abc' } },
	settings: {
		devices: ['mobile', 'desktop'],
		repeat: 3,
		baseUrl: 'http://localhost:3000'
	},
	unresolved: [],
	excluded: [],
	notAuditedCount: 0
}

describe('buildSummary', () => {
	const targets = [
		{
			path: '/',
			folder: 'home',
			pattern: '/',
			rendering: 'static',
			middleware: false,
			bundle: { firstLoadJsBytes: 1000, firstLoadJsGzipBytes: 300 }
		},
		{
			path: '/a',
			folder: 'a',
			pattern: '/a',
			rendering: 'dynamic',
			middleware: false,
			bundle: null
		},
		{
			path: '/b',
			folder: 'b',
			pattern: '/b',
			rendering: 'dynamic',
			middleware: false,
			bundle: null
		}
	]
	const results = new Map([
		[
			'/',
			{
				mobile: result('complete', { performance: 80, lcp: 2000 }),
				desktop: result('complete', { performance: 99, lcp: 500 })
			}
		],
		[
			'/a',
			{
				mobile: result('partial', { performance: 60, lcp: 4000 }, 2),
				desktop: result('failed', {}, 0)
			}
		],
		['/b', {}]
	])
	const summary = buildSummary({
		name: 'before',
		status: 'incomplete',
		targets,
		results,
		meta
	})

	test('computes overall medians per device from measured routes only', () => {
		assert.equal(summary.overall.mobile.routesMeasured, 2)
		assert.equal(summary.overall.mobile.medians.performance, 70)
		assert.equal(summary.overall.mobile.medians.lcp, 3000)
		assert.equal(summary.overall.desktop.routesMeasured, 1)
		assert.equal(summary.overall.desktop.medians.performance, 99)
	})

	test('records statuses, counts, bundle sizes and failed audit ids', () => {
		assert.equal(summary.routes[2].devices.mobile.status, 'pending')
		assert.deepEqual(summary.counts, {
			targets: 3,
			complete: 2,
			partial: 1,
			failed: 1,
			skipped: 0,
			pending: 2
		})
		assert.equal(summary.routes[0].buildFirstLoadJsGzipBytes, 300)
		assert.deepEqual(
			summary.routes[0].devices.mobile.failedAuditIds.accessibility,
			['color-contrast']
		)
		assert.equal(summary.routes[0].devices.mobile.diagnostics.domNodes, 500)
	})

	test('produces a valid summary', () => {
		assert.deepEqual(validateSummary(summary), [])
	})
})

describe('validateSummary', () => {
	test('reports structural problems', () => {
		assert.deepEqual(validateSummary(null), ['summary is not an object'])
		const problems = validateSummary({
			schemaVersion: 2,
			tool: 'x',
			name: 1,
			settings: { devices: ['mobile'] },
			routes: [
				{
					path: 'no-slash',
					devices: {
						tablet: { status: 'weird', metrics: { lcp: 'fast' } }
					}
				},
				{ path: '/dup', devices: {} },
				{ path: '/dup', devices: {} }
			]
		})
		assert.ok(problems.some(problem => problem.includes('schemaVersion')))
		assert.ok(problems.some(problem => problem.includes('tool')))
		assert.ok(problems.some(problem => problem.includes('path is invalid')))
		assert.ok(problems.some(problem => problem.includes('unknown device')))
		assert.ok(problems.some(problem => problem.includes('status "weird"')))
		assert.ok(problems.some(problem => problem.includes('metrics.lcp')))
		assert.ok(problems.some(problem => problem.includes('duplicated')))
	})
})
