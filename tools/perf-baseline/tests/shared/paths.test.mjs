import assert from 'node:assert/strict'
import path from 'node:path'
import { describe, test } from 'node:test'
import {
	assignFolderNames,
	resolveComparisonDir,
	resolveOutputPaths,
	routeToFolderName,
	validateBaselineName
} from '../../src/shared/paths.mjs'

describe('routeToFolderName', () => {
	test('maps paths to single safe folder names', () => {
		assert.equal(routeToFolderName('/'), 'home')
		assert.equal(routeToFolderName('/pricing'), 'pricing')
		assert.equal(
			routeToFolderName('/blog/engineering/post'),
			'blog__engineering__post'
		)
		assert.equal(routeToFolderName('/my%20page'), 'my-page')
		assert.equal(routeToFolderName('/caf%C3%A9'), 'cafe')
		assert.equal(
			routeToFolderName('/search?q=a b&x=1'),
			'search__q-q-a-b-x-1'
		)
		assert.equal(routeToFolderName('/../etc/passwd'), 'etc__passwd')
		assert.equal(routeToFolderName('/.well-known/x'), 'well-known__x')
	})

	test('never returns path separators or parent references', () => {
		for (const input of [
			'/a/../../b',
			'/a\\b',
			'/%2e%2e/%2fsecret',
			'/ä/ö/ü',
			'/<>:"|?*'
		]) {
			const name = routeToFolderName(input)
			assert.ok(!name.includes('/') && !name.includes('\\'), name)
			assert.ok(name !== '..' && !name.startsWith('.'), name)
			assert.ok(name.length > 0, input)
		}
	})

	test('truncates long names with a stable hash', () => {
		const long = `/${'segment/'.repeat(30)}end`
		const name = routeToFolderName(long)
		assert.ok(name.length <= 80)
		assert.equal(name, routeToFolderName(long))
	})
})

describe('assignFolderNames', () => {
	test('resolves collisions, including case-only collisions, with hash suffixes', () => {
		const names = assignFolderNames([
			'/a b',
			'/a-b',
			'/About',
			'/about',
			'/pricing'
		])
		assert.equal(names.get('/pricing'), 'pricing')
		assert.notEqual(names.get('/a b'), names.get('/a-b'))
		assert.match(names.get('/a b'), /^a-b-[0-9a-f]{8}$/)
		assert.notEqual(
			names.get('/About').toLowerCase(),
			names.get('/about').toLowerCase()
		)
		const values = [...names.values()].map(value => value.toLowerCase())
		assert.equal(new Set(values).size, values.length)
	})
})

describe('validateBaselineName', () => {
	test('accepts simple names and rejects unsafe ones', () => {
		assert.equal(validateBaselineName('before'), null)
		assert.equal(validateBaselineName('after-v2.1_rc'), null)
		assert.match(validateBaselineName(''), /required/)
		assert.match(validateBaselineName('../x'), /may only contain/)
		assert.match(validateBaselineName('a b'), /may only contain/)
		assert.match(validateBaselineName('comparisons'), /reserved/)
		assert.match(validateBaselineName('x'.repeat(65)), /at most 64/)
	})
})

describe('output paths', () => {
	test('stay below timings_refactor, also for roots with spaces', () => {
		const root = '/home/me/my project'
		const paths = resolveOutputPaths(root, 'before')
		assert.equal(
			paths.baseline,
			path.join(root, 'timings_refactor', 'before')
		)
		assert.equal(
			paths.summaries,
			path.join(root, 'timings_refactor', 'before', 'summaries')
		)
		assert.equal(
			paths.state,
			path.join(
				root,
				'timings_refactor',
				'before',
				'metadata',
				'run-state.json'
			)
		)
		assert.equal(
			resolveComparisonDir(root, 'before', 'after'),
			path.join(
				root,
				'timings_refactor',
				'comparisons',
				'before-vs-after'
			)
		)
	})
})
