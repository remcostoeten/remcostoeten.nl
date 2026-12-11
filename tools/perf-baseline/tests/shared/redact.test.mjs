import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
	REDACTED,
	isSensitiveHeader,
	redactDeep,
	redactText,
	redactUrl
} from '../../src/shared/redact.mjs'

describe('redaction', () => {
	test('flags credential headers', () => {
		for (const name of [
			'Cookie',
			'set-cookie',
			'Authorization',
			'x-api-key',
			'X-GitHub-Token',
			'x-session-id'
		]) {
			assert.ok(isSensitiveHeader(name), name)
		}
		for (const name of ['content-type', 'cache-control', 'accept']) {
			assert.ok(!isSensitiveHeader(name), name)
		}
	})

	test('redacts credentials in URLs and keeps other parameters', () => {
		const redacted = new URL(
			redactUrl(
				'https://user:pass@app.dev/cb?code=123&access_token=abc&page=2'
			)
		)
		assert.equal(redacted.username, '')
		assert.equal(redacted.password, '')
		assert.equal(redacted.searchParams.get('code'), REDACTED)
		assert.equal(redacted.searchParams.get('access_token'), REDACTED)
		assert.equal(redacted.searchParams.get('page'), '2')
		assert.equal(redactUrl('/relative?token=1'), '/relative?token=1')
		assert.equal(
			redactUrl('https://app.dev/plain'),
			'https://app.dev/plain'
		)
	})

	test('redacts URLs inside text', () => {
		const text = redactText('GET https://app.dev/x?token=secret failed')
		assert.ok(!text.includes('secret'))
		assert.ok(text.startsWith('GET https://app.dev/x?token='))
	})

	test('redacts headers objects deeply without touching unrelated keys', () => {
		const output = redactDeep({
			configSettings: { extraHeaders: { Cookie: 'session=1' } },
			items: [
				{
					url: 'https://app.dev/?apiKey=1',
					sessionTargetType: 'page',
					author: 'me'
				}
			]
		})
		assert.equal(output.configSettings.extraHeaders.Cookie, REDACTED)
		assert.equal(output.items[0].sessionTargetType, 'page')
		assert.equal(output.items[0].author, 'me')
		assert.ok(!output.items[0].url.includes('apiKey=1'))
	})
})
