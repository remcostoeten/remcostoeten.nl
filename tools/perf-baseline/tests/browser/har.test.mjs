import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
	inferResourceType,
	isThirdParty,
	redactHar,
	summarizeHar
} from '../../src/browser/har.mjs'
import { REDACTED } from '../../src/shared/redact.mjs'

function entry({
	url,
	status = 200,
	mime = 'text/html',
	time = 10,
	transfer = 1000,
	type,
	method = 'GET',
	failure
}) {
	return {
		_resourceType: type,
		time,
		request: {
			method,
			url,
			headers: [
				{ name: 'Cookie', value: 'session=abc' },
				{ name: 'Accept', value: '*/*' }
			],
			cookies: [{ name: 'session', value: 'abc' }],
			queryString: [{ name: 'token', value: 'xyz' }],
			postData:
				method === 'POST'
					? {
							mimeType: 'application/json',
							text: '{"password":"hunter2"}'
						}
					: undefined
		},
		response: {
			status,
			headers: [
				{ name: 'Set-Cookie', value: 'session=abc' },
				{ name: 'Content-Type', value: mime }
			],
			cookies: [{ name: 'session', value: 'abc' }],
			content: { size: transfer * 3, mimeType: mime, text: 'body' },
			_transferSize: transfer,
			_failureText: failure
		}
	}
}

const har = {
	log: {
		pages: [{ title: 'http://localhost:3000/?token=abc' }],
		entries: [
			entry({
				url: 'http://localhost:3000/',
				type: 'document',
				time: 40,
				transfer: 20000
			}),
			entry({
				url: 'http://localhost:3000/_next/static/a.js',
				mime: 'application/javascript',
				time: 1500,
				transfer: 50000
			}),
			entry({
				url: 'http://localhost:3000/api/items?token=xyz',
				mime: 'application/json',
				type: 'fetch',
				time: 300,
				transfer: 2000
			}),
			entry({
				url: 'http://localhost:3000/about?_rsc=abc',
				mime: 'text/x-component',
				type: 'fetch',
				time: 5,
				transfer: 800
			}),
			entry({
				url: 'http://localhost:3000/api/save',
				method: 'POST',
				mime: 'application/json',
				type: 'fetch',
				status: 500,
				time: 20,
				transfer: 100
			}),
			entry({
				url: 'https://cdn.example.com/lib.js',
				mime: 'application/javascript',
				type: 'script',
				time: 80,
				transfer: 9000
			}),
			entry({
				url: 'https://cdn.example.com/blocked.js',
				status: 0,
				mime: '',
				type: 'script',
				time: 0,
				transfer: -1,
				failure: 'net::ERR_BLOCKED_BY_CLIENT'
			})
		]
	}
}

describe('redactHar', () => {
	const redacted = redactHar(har)
	const text = JSON.stringify(redacted)

	test('removes cookie values, sensitive headers, credentials in URLs, bodies and content', () => {
		assert.ok(!text.includes('session=abc'))
		assert.ok(!text.includes('hunter2'))
		assert.ok(!text.includes('token=xyz'))
		assert.ok(!text.includes('"body"'))
		const first = redacted.log.entries[0]
		assert.equal(
			first.request.headers.find(header => header.name === 'Cookie')
				.value,
			REDACTED
		)
		assert.equal(
			first.request.headers.find(header => header.name === 'Accept')
				.value,
			'*/*'
		)
		assert.equal(first.request.cookies[0].value, REDACTED)
		assert.equal(first.request.queryString[0].value, REDACTED)
		assert.equal(redacted.log.entries[4].request.postData.text, REDACTED)
		assert.ok(!redacted.log.pages[0].title.includes('token=abc'))
	})

	test('does not modify the input', () => {
		assert.equal(har.log.entries[0].request.cookies[0].value, 'abc')
	})
})

describe('summarizeHar', () => {
	const summary = summarizeHar(redactHar(har), {
		baseUrl: 'http://localhost:3000',
		slowRequestMs: 1000
	})

	test('counts requests and transfer bytes per type', () => {
		assert.equal(summary.requestCount, 7)
		assert.equal(
			summary.totalTransferBytes,
			20000 + 50000 + 2000 + 800 + 100 + 9000
		)
		assert.equal(summary.transferSizeKnownFor, 6)
		assert.equal(summary.byResourceType.script.count, 3)
		assert.equal(summary.byResourceType.document.transferBytes, 20000)
	})

	test('finds failed, slow, third-party and API requests and separates RSC prefetches', () => {
		assert.equal(summary.failed.length, 2)
		assert.ok(
			summary.failed.some(
				item => item.failure === 'net::ERR_BLOCKED_BY_CLIENT'
			)
		)
		assert.deepEqual(
			summary.slow.map(item => item.durationMs),
			[1500]
		)
		assert.equal(summary.thirdParty.count, 2)
		assert.equal(summary.thirdParty.hosts[0].host, 'cdn.example.com')
		assert.equal(summary.api.length, 2)
		assert.equal(summary.api[0].durationMs, 300)
		assert.equal(summary.rscRequests, 1)
	})
})

describe('helpers', () => {
	test('inferResourceType falls back to MIME types', () => {
		assert.equal(
			inferResourceType({
				response: { content: { mimeType: 'text/css' } }
			}),
			'stylesheet'
		)
		assert.equal(
			inferResourceType({
				response: { content: { mimeType: 'image/avif' } }
			}),
			'image'
		)
		assert.equal(
			inferResourceType({
				response: { content: { mimeType: 'font/woff2' } }
			}),
			'font'
		)
		assert.equal(
			inferResourceType({ _resourceType: 'xhr', response: {} }),
			'xhr'
		)
	})

	test('isThirdParty treats loopback names as first party', () => {
		assert.equal(
			isThirdParty('http://127.0.0.1:3000/a', 'http://localhost:3000'),
			false
		)
		assert.equal(
			isThirdParty(
				'https://fonts.gstatic.com/x',
				'http://localhost:3000'
			),
			true
		)
		assert.equal(
			isThirdParty('https://www.app.dev/x', 'https://www.app.dev'),
			false
		)
	})
})
