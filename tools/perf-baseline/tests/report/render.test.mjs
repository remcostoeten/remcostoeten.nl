import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
	escapeHtml,
	renderComparisonMarkdown,
	renderSummaryHtml,
	toCsv
} from '../../src/report/render.mjs'

describe('toCsv', () => {
	test('quotes commas, quotes and newlines and leaves null empty', () => {
		assert.equal(
			toCsv([['a', 'b,c', 'say "hi"', null, 3]]),
			'a,"b,c","say ""hi""",,3\n'
		)
		assert.equal(toCsv([['multi\nline']]), '"multi\nline"\n')
	})
})

describe('escapeHtml', () => {
	test('escapes markup characters', () => {
		assert.equal(
			escapeHtml('<a href="x">\'&'),
			'&lt;a href=&quot;x&quot;&gt;&#39;&amp;'
		)
		assert.equal(escapeHtml(null), '')
	})
})

describe('renderSummaryHtml', () => {
	test('escapes route paths and links to the Lighthouse report', () => {
		const html = renderSummaryHtml({
			name: 'before',
			status: 'complete',
			createdAt: 'now',
			project: { git: { commit: 'abc', dirty: false } },
			settings: {
				baseUrl: 'http://localhost:3000',
				repeat: 3,
				devices: ['mobile']
			},
			aggregation: 'medians',
			overall: {
				mobile: {
					routesMeasured: 1,
					aggregation: 'median across routes',
					medians: {}
				}
			},
			routes: [
				{
					path: '/<script>',
					folder: 'script',
					devices: {
						mobile: {
							status: 'complete',
							runsSucceeded: 3,
							runsAttempted: 3,
							metrics: { performance: 90 }
						}
					}
				}
			],
			unresolved: [{ pattern: '/x/[id]', reason: 'no examples' }]
		})
		assert.ok(html.includes('&lt;script&gt;'))
		assert.ok(!html.includes('<script>'))
		assert.ok(html.includes('../routes/script/mobile/lighthouse.html'))
		assert.ok(html.includes('/x/[id]'))
	})
})

describe('renderComparisonMarkdown', () => {
	test('escapes pipes in table cells', () => {
		const metric = {
			before: 1,
			after: 2,
			delta: 1,
			percent: 100,
			change: 'regressed'
		}
		const metrics = new Proxy({}, { get: () => metric })
		const markdown = renderComparisonMarkdown({
			before: { name: 'a', createdAt: 'x', status: 'complete' },
			after: { name: 'b', createdAt: 'y', status: 'complete' },
			aggregation: 'medians',
			warnings: [],
			devices: ['mobile'],
			overall: {
				mobile: { aggregation: 'median across 1 routes', metrics }
			},
			highlights: {
				improvements: [],
				regressions: [],
				slowestRoutes: {},
				largestJsPayloads: {},
				worstCls: {},
				failedRoutes: []
			},
			newRoutes: [],
			removedRoutes: [],
			routes: [
				{
					path: '/a|b',
					presence: 'both',
					devices: { mobile: { metrics } }
				}
			]
		})
		assert.ok(markdown.includes('/a\\|b'))
		assert.ok(markdown.includes('# a vs b'))
	})
})
