import { isNumber, round } from '../shared/stats.mjs'

export const CATEGORY_KEYS = {
	performance: 'performance',
	accessibility: 'accessibility',
	'best-practices': 'bestPractices',
	seo: 'seo'
}

const METRIC_AUDITS = {
	fcp: 'first-contentful-paint',
	lcp: 'largest-contentful-paint',
	cls: 'cumulative-layout-shift',
	tbt: 'total-blocking-time',
	speedIndex: 'speed-index',
	tti: 'interactive',
	ttfb: 'server-response-time',
	maxPotentialFid: 'max-potential-fid',
	mainThreadMs: 'mainthread-work-breakdown',
	jsExecutionMs: 'bootup-time',
	domElements: 'dom-size-insight'
}

const RESOURCE_TYPES = {
	Script: 'jsBytes',
	Stylesheet: 'cssBytes',
	Image: 'imageBytes',
	Font: 'fontBytes',
	Document: 'documentBytes',
	Media: 'mediaBytes'
}

const SUMMARY_TYPES = {
	script: 'jsBytes',
	stylesheet: 'cssBytes',
	image: 'imageBytes',
	font: 'fontBytes',
	document: 'documentBytes',
	media: 'mediaBytes'
}

const SCORED_MODES = new Set(['binary', 'numeric', 'metricSavings'])
const PASS_THRESHOLD = 0.9

function scoreOf(lhr, categoryId) {
	const score = lhr.categories?.[categoryId]?.score
	return isNumber(score) ? Math.round(score * 100) : null
}

function numericValue(lhr, auditId) {
	const value = lhr.audits?.[auditId]?.numericValue
	return isNumber(value) ? value : null
}

function resourceBreakdown(lhr) {
	const items = lhr.audits?.['network-requests']?.details?.items
	const totals = {
		totalBytes: numericValue(lhr, 'total-byte-weight'),
		jsBytes: null,
		cssBytes: null,
		imageBytes: null,
		fontBytes: null,
		documentBytes: null,
		mediaBytes: null,
		thirdPartyBytes: null,
		requestCount: null,
		source: null
	}
	if (Array.isArray(items)) {
		for (const key of Object.values(RESOURCE_TYPES)) totals[key] = 0
		const mainOrigin = safeOrigin(lhr.finalDisplayedUrl ?? lhr.finalUrl)
		totals.thirdPartyBytes = 0
		totals.requestCount = items.length
		for (const item of items) {
			const size = isNumber(item.transferSize) ? item.transferSize : 0
			const key = RESOURCE_TYPES[item.resourceType]
			if (key) totals[key] += size
			if (
				mainOrigin &&
				safeOrigin(item.url) &&
				safeOrigin(item.url) !== mainOrigin
			) {
				totals.thirdPartyBytes += size
			}
		}
		totals.source = 'network-requests'
		return totals
	}
	const summary = lhr.audits?.['resource-summary']?.details?.items
	if (Array.isArray(summary)) {
		for (const item of summary) {
			if (item.resourceType === 'total')
				totals.requestCount = item.requestCount
			if (item.resourceType === 'third-party')
				totals.thirdPartyBytes = item.transferSize
			const key = SUMMARY_TYPES[item.resourceType]
			if (key) totals[key] = item.transferSize
		}
		totals.source = 'resource-summary'
	}
	return totals
}

function safeOrigin(value) {
	try {
		return new URL(value).origin
	} catch {
		return null
	}
}

function failedAuditsFor(lhr, categoryId) {
	const category = lhr.categories?.[categoryId]
	if (!category) return []
	const failed = []
	for (const ref of category.auditRefs ?? []) {
		if (categoryId === 'performance' && ref.group === 'metrics') continue
		const audit = lhr.audits?.[ref.id]
		if (!audit || !SCORED_MODES.has(audit.scoreDisplayMode)) continue
		if (!isNumber(audit.score) || audit.score >= PASS_THRESHOLD) continue
		failed.push({
			id: ref.id,
			title: audit.title,
			description: audit.description,
			score: round(audit.score, 2),
			displayValue: audit.displayValue ?? null,
			group: ref.group ?? null,
			weight: ref.weight ?? 0,
			itemCount: Array.isArray(audit.details?.items)
				? audit.details.items.length
				: null
		})
	}
	return failed.sort(
		(left, right) =>
			right.weight - left.weight || left.id.localeCompare(right.id)
	)
}

function auditErrors(lhr) {
	return Object.values(lhr.audits ?? {})
		.filter(audit => audit.scoreDisplayMode === 'error')
		.map(audit => ({ id: audit.id, message: audit.errorMessage ?? null }))
}

function itemsOf(lhr, auditId, mapItem) {
	const items = lhr.audits?.[auditId]?.details?.items
	return Array.isArray(items) ? items.map(mapItem) : []
}

/**
 * @name extractLighthouseResult
 * @description Extracts scores (0-100), lab metrics, transfer sizes per
 * resource type, failed audits per category, browser warnings, deprecated
 * API usage and SEO findings from a Lighthouse result. Missing values are
 * null, never zero.
 *
 * @example
 * const result = extractLighthouseResult(lhr)
 * result.scores.performance
 * result.metrics.lcp
 */
export function extractLighthouseResult(lhr) {
	const runtimeError = lhr.runtimeError?.code
		? {
				code: lhr.runtimeError.code,
				message: lhr.runtimeError.message ?? null
			}
		: null
	const scores = Object.fromEntries(
		Object.entries(CATEGORY_KEYS).map(([id, key]) => [
			key,
			scoreOf(lhr, id)
		])
	)
	const metrics = Object.fromEntries(
		Object.entries(METRIC_AUDITS).map(([key, auditId]) => [
			key,
			numericValue(lhr, auditId)
		])
	)
	const resources = resourceBreakdown(lhr)

	const failedAudits = {
		performance: failedAuditsFor(lhr, 'performance'),
		accessibility: failedAuditsFor(lhr, 'accessibility'),
		bestPractices: failedAuditsFor(lhr, 'best-practices'),
		seo: failedAuditsFor(lhr, 'seo')
	}

	const seoGroups = new Map(
		(lhr.categories?.seo?.auditRefs ?? []).map(ref => [ref.id, ref.group])
	)

	return {
		ok: !runtimeError && scores.performance !== null,
		runtimeError,
		runWarnings: lhr.runWarnings ?? [],
		lighthouseVersion: lhr.lighthouseVersion ?? null,
		requestedUrl: lhr.requestedUrl ?? null,
		finalUrl: lhr.finalDisplayedUrl ?? lhr.finalUrl ?? null,
		fetchTime: lhr.fetchTime ?? null,
		formFactor: lhr.configSettings?.formFactor ?? null,
		throttlingMethod: lhr.configSettings?.throttlingMethod ?? null,
		throttling: lhr.configSettings?.throttling ?? null,
		screenEmulation: lhr.configSettings?.screenEmulation ?? null,
		benchmarkIndex: lhr.environment?.benchmarkIndex ?? null,
		hostUserAgent: lhr.environment?.hostUserAgent ?? null,
		scores,
		metrics,
		resources,
		failedAudits,
		auditErrors: auditErrors(lhr),
		longTaskCount: itemsOf(lhr, 'long-tasks', item => item).length,
		browserWarnings: {
			consoleErrors: itemsOf(lhr, 'errors-in-console', item => ({
				source: item.source ?? null,
				description: item.description ?? null,
				url: item.sourceLocation?.url ?? null
			})),
			deprecations: itemsOf(lhr, 'deprecations', item => ({
				description:
					typeof item.value === 'string'
						? item.value
						: (item.value?.formattedDefault ??
							item.description ??
							null),
				url: item.source?.url ?? null
			})),
			inspectorIssues: itemsOf(lhr, 'inspector-issues', item => ({
				issueType:
					typeof item.issueType === 'string'
						? item.issueType
						: (item.issueType?.formattedDefault ?? null)
			}))
		},
		seoFindings: failedAudits.seo.map(audit => ({
			id: audit.id,
			title: audit.title,
			area:
				seoGroups.get(audit.id) === 'seo-crawl'
					? 'crawlability'
					: seoGroups.get(audit.id) === 'seo-content'
						? 'metadata and content'
						: (seoGroups.get(audit.id) ?? 'other')
		}))
	}
}

/**
 * @name flattenRunMetrics
 * @description Flattens one extracted run to the numeric fields that are
 * medianed across repetitions.
 *
 * @example
 * flattenRunMetrics(extractLighthouseResult(lhr)).lcp
 */
export function flattenRunMetrics(result) {
	return {
		...result.scores,
		...result.metrics,
		totalBytes: result.resources.totalBytes,
		jsBytes: result.resources.jsBytes,
		cssBytes: result.resources.cssBytes,
		imageBytes: result.resources.imageBytes,
		fontBytes: result.resources.fontBytes,
		documentBytes: result.resources.documentBytes,
		thirdPartyBytes: result.resources.thirdPartyBytes,
		requestCount: result.resources.requestCount,
		longTaskCount: result.longTaskCount
	}
}
