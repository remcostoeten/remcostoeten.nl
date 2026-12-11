import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
	commandFromConfig,
	parseBuildOutput
} from '../../src/project/build.mjs'
import { detectPackageManager } from '../../src/project/environment.mjs'

describe('parseBuildOutput', () => {
	test('parses the Next.js route table and ignores other lines', () => {
		const output = [
			'\x1b[32m✓\x1b[39m Compiled successfully in 12.3s',
			'Route (app)                     Revalidate  Expire',
			'┌ ◐ /                                    10m      1h',
			'├ ○ /_not-found',
			'├ ƒ /api/auth/[...all]',
			'├ ● /legacy/[slug]',
			'│ ├ /legacy/one',
			'└ ◐ /tools/[slug]                         1d      1w',
			'○  (Static)   prerendered as static content'
		].join('\n')
		const parsed = parseBuildOutput(output)
		assert.equal(parsed.compiledIn, '12.3s')
		assert.deepEqual(
			parsed.routes.map(route => [route.route, route.rendering]),
			[
				['/', 'partial-prerender'],
				['/_not-found', 'static'],
				['/api/auth/[...all]', 'dynamic'],
				['/legacy/[slug]', 'ssg'],
				['/tools/[slug]', 'partial-prerender']
			]
		)
		assert.deepEqual(parsed.routes[0].columns, ['10m', '1h'])
	})
})

describe('commandFromConfig', () => {
	test('accepts arrays and strings and falls back', () => {
		assert.deepEqual(
			commandFromConfig(['bun', 'run', 'build:next'], ['x']),
			['bun', 'run', 'build:next']
		)
		assert.deepEqual(commandFromConfig('bun run start', ['x']), [
			'bun',
			'run',
			'start'
		])
		assert.deepEqual(commandFromConfig(null, ['next', 'build']), [
			'next',
			'build'
		])
	})
})

describe('detectPackageManager', () => {
	test('reads the packageManager field', () => {
		assert.deepEqual(
			detectPackageManager('/nowhere', { packageManager: 'bun@1.3.11' }),
			{
				name: 'bun',
				version: '1.3.11',
				source: 'package.json packageManager'
			}
		)
		assert.equal(detectPackageManager('/nowhere', {}).source, 'default')
	})
})
