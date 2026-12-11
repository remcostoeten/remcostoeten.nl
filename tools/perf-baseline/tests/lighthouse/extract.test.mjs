import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, test } from 'node:test'
import {
	extractLighthouseResult,
	flattenRunMetrics
} from '../../src/lighthouse/extract.mjs'

const lhr = JSON.parse(
	readFileSync(
		path.resolve(import.meta.dirname, '..', 'fixtures', 'lhr-mobile.json'),
		'utf8'
	)
)

describe('extractLighthouseResult', () => {
	const result = extractLighthouseResult(lhr)

	test('reads category scores as 0-100 integers', () => {
		assert.equal(result.ok, true)
		assert.deepEqual(result.scores, {
			performance: 86,
			accessibility: 96,
			bestPractices: 96,
			seo: 100
		})
	})

	test('reads lab metrics from their audits', () => {
		assert.equal(
			result.metrics.fcp,
			lhr.audits['first-contentful-paint'].numericValue
		)
		assert.equal(
			result.metrics.lcp,
			lhr.audits['largest-contentful-paint'].numericValue
		)
		assert.equal(result.metrics.cls, 0)
		assert.equal(
			result.metrics.tbt,
			lhr.audits['total-blocking-time'].numericValue
		)
		assert.equal(
			result.metrics.speedIndex,
			lhr.audits['speed-index'].numericValue
		)
		assert.equal(result.metrics.tti, lhr.audits.interactive.numericValue)
		assert.equal(result.metrics.ttfb, 104)
		assert.equal(result.metrics.domElements, 602)
	})

	test('sums transfer sizes per resource type from network-requests', () => {
		assert.equal(result.resources.source, 'network-requests')
		assert.equal(result.resources.requestCount, 6)
		assert.equal(result.resources.documentBytes, 158866)
		assert.equal(result.resources.fontBytes, 40780 + 30204)
		assert.equal(result.resources.jsBytes, 2549 + 8831 + 74029)
		assert.equal(result.resources.cssBytes, 0)
		assert.equal(result.resources.imageBytes, 0)
		assert.equal(result.resources.thirdPartyBytes, 0)
		assert.equal(result.resources.totalBytes, 813992)
	})

	test('lists failed audits per category, excluding performance metrics', () => {
		assert.deepEqual(
			result.failedAudits.accessibility.map(audit => audit.id),
			['color-contrast']
		)
		assert.ok(result.failedAudits.accessibility[0].description.length > 0)
		assert.deepEqual(
			result.failedAudits.bestPractices.map(audit => audit.id),
			['errors-in-console']
		)
		assert.deepEqual(result.failedAudits.seo, [])
		const performanceIds = result.failedAudits.performance.map(
			audit => audit.id
		)
		assert.ok(!performanceIds.includes('total-blocking-time'))
	})

	test('collects browser warnings', () => {
		assert.equal(result.browserWarnings.consoleErrors.length, 2)
		assert.match(
			result.browserWarnings.consoleErrors[0].description,
			/status of 500/
		)
		assert.deepEqual(result.browserWarnings.deprecations, [])
		assert.equal(result.longTaskCount, 3)
	})

	test('falls back to resource-summary and keeps missing values null', () => {
		const copy = structuredClone(lhr)
		delete copy.audits['network-requests']
		delete copy.audits.interactive
		const fallback = extractLighthouseResult(copy)
		assert.equal(fallback.resources.source, 'resource-summary')
		assert.equal(fallback.resources.jsBytes, 482015)
		assert.equal(fallback.resources.requestCount, 56)
		assert.equal(fallback.metrics.tti, null)
	})

	test('reports runtime errors as not ok', () => {
		const copy = structuredClone(lhr)
		copy.runtimeError = {
			code: 'NO_FCP',
			message: 'The page did not paint any content.'
		}
		copy.categories.performance.score = null
		const failed = extractLighthouseResult(copy)
		assert.equal(failed.ok, false)
		assert.equal(failed.runtimeError.code, 'NO_FCP')
		assert.equal(failed.scores.performance, null)
	})

	test('flattens a run for medians', () => {
		const flat = flattenRunMetrics(result)
		assert.equal(flat.performance, 86)
		assert.equal(flat.jsBytes, result.resources.jsBytes)
		assert.equal(flat.lcp, result.metrics.lcp)
	})
})
