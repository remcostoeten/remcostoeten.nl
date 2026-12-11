import assert from 'node:assert/strict'
import path from 'node:path'
import { describe, test } from 'node:test'
import { DEFAULT_CONFIG, resolveConfig } from '../../src/config.mjs'
import { readNextBuild } from '../../src/discovery/manifests.mjs'
import {
	globToRegExp,
	matchesAny,
	normalizeRoutePath,
	parseRoutesFile,
	resolveRoutes
} from '../../src/discovery/routes.mjs'

const FIXTURE = path.resolve(import.meta.dirname, '..', 'fixtures', 'next-app')

function config(overrides = {}) {
	return resolveConfig(overrides, {}, FIXTURE).config
}

describe('globToRegExp', () => {
	test('a trailing /* matches the prefix and everything below it', () => {
		assert.ok(globToRegExp('/api/*').test('/api'))
		assert.ok(globToRegExp('/api/*').test('/api/a/b'))
		assert.ok(!globToRegExp('/api/*').test('/apis'))
	})

	test('* matches across segments and literals are escaped', () => {
		assert.ok(globToRegExp('/blog/*/edit').test('/blog/a/b/edit'))
		assert.ok(globToRegExp('/file.txt').test('/file.txt'))
		assert.ok(!globToRegExp('/file.txt').test('/fileXtxt'))
		assert.ok(globToRegExp('*').test('/anything'))
	})

	test('matchesAny ignores the query string', () => {
		assert.equal(matchesAny('/admin/users?tab=1', ['/admin/*']), '/admin/*')
		assert.equal(matchesAny('/about', ['/admin/*']), null)
	})
})

describe('normalizeRoutePath', () => {
	test('normalizes paths and same-origin URLs', () => {
		assert.equal(
			normalizeRoutePath('/blog/', 'http://localhost:3000'),
			'/blog'
		)
		assert.equal(normalizeRoutePath('/', 'http://localhost:3000'), '/')
		assert.equal(
			normalizeRoutePath(
				'http://localhost:3000/a/b/?x=1#top',
				'http://localhost:3000'
			),
			'/a/b?x=1'
		)
		assert.equal(
			normalizeRoutePath('/with space', 'http://localhost:3000'),
			'/with%20space'
		)
	})

	test('rejects other origins and non-paths', () => {
		assert.throws(
			() =>
				normalizeRoutePath(
					'https://example.com/',
					'http://localhost:3000'
				),
			/not on the base URL/
		)
		assert.throws(
			() => normalizeRoutePath('pricing', 'http://localhost:3000'),
			/must start with/
		)
	})
})

describe('parseRoutesFile', () => {
	test('skips comments and blank lines', () => {
		assert.deepEqual(
			parseRoutesFile('# routes\n/\n\n  /pricing  \r\n# done\n'),
			['/', '/pricing']
		)
	})
})

describe('resolveRoutes', () => {
	test('auto-discovers pages and prerendered examples, reports unresolved dynamic routes', async () => {
		const build = await readNextBuild(FIXTURE)
		const plan = resolveRoutes({
			build,
			config: config(),
			explicitRoutes: []
		})
		const paths = plan.targets.map(target => target.path)

		assert.equal(paths[0], '/')
		for (const expected of [
			'/pricing',
			'/dashboard',
			'/blog/hello-world',
			'/blog/nested/post',
			'/docs',
			'/legacy',
			'/legacy/one'
		]) {
			assert.ok(paths.includes(expected), `${expected} should be audited`)
		}
		for (const absent of [
			'/api/health',
			'/rss',
			'/robots.txt',
			'/_not-found',
			'/feed/(.)photo/[id]'
		]) {
			assert.ok(
				!paths.includes(absent),
				`${absent} should not be audited`
			)
		}

		const unresolved = plan.unresolved.map(item => item.pattern)
		assert.deepEqual(unresolved.sort(), [
			'/photo/[id]',
			'/products/[id]',
			'/settings/[tab]'
		])
		assert.ok(
			plan.notAudited.some(
				item => item.pattern === '/api/health' && item.type === 'api'
			)
		)
		assert.ok(
			plan.notAudited.some(
				item =>
					item.pattern === '/feed/(.)photo/[id]' &&
					item.type === 'interception'
			)
		)

		const blogPost = plan.targets.find(
			target => target.path === '/blog/nested/post'
		)
		assert.equal(blogPost.pattern, '/blog/[...slug]')
		assert.deepEqual(blogPost.sources, ['prerender-manifest'])
		assert.equal(
			plan.targets.find(target => target.path === '/docs').pattern,
			'/docs/[[...slug]]'
		)
		assert.equal(
			plan.targets.find(target => target.path === '/dashboard')
				.middleware,
			true
		)
		assert.equal(
			plan.targets.find(target => target.path === '/pricing').middleware,
			false
		)
	})

	test('combines configured dynamic examples, manual routes and exclusions', async () => {
		const build = await readNextBuild(FIXTURE)
		const plan = resolveRoutes({
			build,
			config: config({
				dynamicRoutes: {
					'/products/[id]': ['/products/example-product']
				},
				routes: ['/pricing', '/campaign/landing', '/blog/[slug]'],
				exclude: ['/api/*', '/_next/*', '/legacy/*'],
				maxExamplesPerDynamicRoute: 1
			}),
			explicitRoutes: []
		})
		const paths = plan.targets.map(target => target.path)
		assert.ok(paths.includes('/products/example-product'))
		assert.ok(paths.includes('/blog/hello-world'))
		assert.ok(
			!paths.includes('/blog/nested/post'),
			'limited to one prerendered example'
		)
		assert.ok(!paths.includes('/legacy'))
		assert.ok(
			plan.excluded.some(
				item =>
					item.path === '/legacy/one' &&
					item.rule.includes('/legacy/*')
			)
		)

		const pricing = plan.targets.find(target => target.path === '/pricing')
		assert.deepEqual(pricing.sources, ['build-manifest', 'config'])

		const manual = plan.targets.find(
			target => target.path === '/campaign/landing'
		)
		assert.equal(manual.inBuildManifest, false)
		assert.equal(manual.pattern, null)

		assert.ok(
			plan.unresolved.some(
				item =>
					item.pattern === '/blog/[slug]' && item.source === 'config'
			)
		)
		assert.ok(
			!plan.unresolved.some(item => item.pattern === '/products/[id]')
		)
	})

	test('excluded dynamic routes without examples are not reported as unresolved', async () => {
		const build = await readNextBuild(FIXTURE)
		const plan = resolveRoutes({
			build,
			config: config({ exclude: ['/api/*', '/_next/*', '/settings/*'] }),
			explicitRoutes: []
		})
		assert.ok(
			!plan.unresolved.some(item => item.pattern === '/settings/[tab]')
		)
		assert.ok(plan.excluded.some(item => item.path === '/settings/[tab]'))
	})

	test('include restricts discovery and auth applies by glob', async () => {
		const build = await readNextBuild(FIXTURE)
		const resolved = resolveConfig(
			{
				include: ['/blog/*', '/dashboard'],
				auth: { applyTo: ['/dashboard'] }
			},
			{},
			FIXTURE
		).config
		resolved.auth.storageState = '/tmp/state.json'
		const plan = resolveRoutes({
			build,
			config: resolved,
			explicitRoutes: []
		})
		assert.deepEqual(plan.targets.map(target => target.path).sort(), [
			'/blog/hello-world',
			'/blog/nested/post',
			'/dashboard'
		])
		assert.equal(
			plan.targets.find(target => target.path === '/dashboard').useAuth,
			true
		)
		assert.equal(
			plan.targets.find(target => target.path === '/blog/hello-world')
				.useAuth,
			false
		)
	})

	test('explicit routes replace discovery and are not filtered', async () => {
		const build = await readNextBuild(FIXTURE)
		const plan = resolveRoutes({
			build,
			config: config(),
			explicitRoutes: [
				{ path: '/pricing', source: 'cli --route' },
				{
					path: 'http://localhost:3000/api/health',
					source: 'cli --route'
				},
				{ path: 'https://elsewhere.dev/', source: 'cli --route' }
			]
		})
		assert.deepEqual(
			plan.targets.map(target => target.path),
			['/api/health', '/pricing']
		)
		assert.equal(plan.invalid.length, 1)
		assert.equal(plan.unresolved.length, 0)
	})

	test('works without a build when routes are listed manually', () => {
		const plan = resolveRoutes({
			build: null,
			config: config({ routes: ['/a', '/b'] }),
			explicitRoutes: []
		})
		assert.deepEqual(
			plan.targets.map(target => target.path),
			['/a', '/b']
		)
		assert.equal(plan.targets[0].rendering, 'unknown')
	})

	test('defaults exclude API and _next paths', () => {
		assert.deepEqual(DEFAULT_CONFIG.exclude, ['/api/*', '/_next/*'])
	})
})
