import assert from 'node:assert/strict'
import path from 'node:path'
import { describe, test } from 'node:test'
import {
	classifyRoute,
	parseAppPathKey,
	parseDynamicSegments,
	patternToRegExp,
	readBundleStats,
	readNextBuild
} from '../../src/discovery/manifests.mjs'

const FIXTURE = path.resolve(import.meta.dirname, '..', 'fixtures', 'next-app')

describe('parseDynamicSegments', () => {
	test('detects dynamic, catch-all and optional catch-all segments', () => {
		assert.deepEqual(parseDynamicSegments('/shop/[category]/[...rest]'), [
			{ name: 'category', kind: 'dynamic' },
			{ name: 'rest', kind: 'catch-all' }
		])
		assert.deepEqual(parseDynamicSegments('/docs/[[...slug]]'), [
			{ name: 'slug', kind: 'optional-catch-all' }
		])
		assert.deepEqual(parseDynamicSegments('/about'), [])
	})
})

describe('patternToRegExp', () => {
	test('matches single dynamic segments only within one segment', () => {
		const regex = patternToRegExp('/products/[id]')
		assert.ok(regex.test('/products/42'))
		assert.ok(regex.test('/products/42/'))
		assert.ok(!regex.test('/products/42/reviews'))
		assert.ok(!regex.test('/products'))
	})

	test('catch-all needs at least one segment', () => {
		const regex = patternToRegExp('/blog/[...slug]')
		assert.ok(regex.test('/blog/a'))
		assert.ok(regex.test('/blog/a/b/c'))
		assert.ok(!regex.test('/blog'))
	})

	test('optional catch-all also matches the base path', () => {
		const regex = patternToRegExp('/docs/[[...slug]]')
		assert.ok(regex.test('/docs'))
		assert.ok(regex.test('/docs/a/b'))
		assert.ok(!regex.test('/documents'))
	})

	test('escapes literal characters', () => {
		assert.ok(patternToRegExp('/robots.txt').test('/robots.txt'))
		assert.ok(!patternToRegExp('/robots.txt').test('/robotsXtxt'))
		assert.ok(patternToRegExp('/').test('/'))
	})
})

describe('classifyRoute', () => {
	test('classifies route types', () => {
		assert.equal(classifyRoute('/', 'page'), 'page')
		assert.equal(classifyRoute('/api/health', 'route'), 'api')
		assert.equal(classifyRoute('/api/legacy', 'page'), 'api')
		assert.equal(classifyRoute('/rss', 'route'), 'route-handler')
		assert.equal(classifyRoute('/robots.txt', 'route'), 'metadata')
		assert.equal(classifyRoute('/sitemap.xml', 'route'), 'metadata')
		assert.equal(
			classifyRoute('/blog/opengraph-image-ab12cd', 'route'),
			'metadata'
		)
		assert.equal(classifyRoute('/_not-found', 'page'), 'internal')
		assert.equal(classifyRoute('/404', 'page'), 'internal')
		assert.equal(
			classifyRoute('/feed/(.)photo/[id]', 'page'),
			'interception'
		)
	})
})

describe('parseAppPathKey', () => {
	test('extracts groups and parallel slots', () => {
		assert.deepEqual(parseAppPathKey('/(shop)/(sale)/@modal/cart/page'), {
			kind: 'page',
			groups: ['shop', 'sale'],
			slots: ['modal']
		})
		assert.equal(parseAppPathKey('/api/x/route').kind, 'route')
		assert.deepEqual(
			parseAppPathKey('/feed/@modal/(.)photo/[id]/page').groups,
			[]
		)
	})
})

describe('readNextBuild', () => {
	test('reads app and pages router routes from the manifests', async () => {
		const build = await readNextBuild(FIXTURE)
		assert.equal(build.buildId, 'fixture-build-id')
		assert.deepEqual(build.router, { app: true, pages: true })
		assert.equal(build.redirectCount, 2)

		const byPattern = new Map(
			build.routes.map(route => [
				`${route.router}:${route.pattern}`,
				route
			])
		)

		const home = byPattern.get('app:/')
		assert.equal(home.type, 'page')
		assert.deepEqual(home.groups, ['marketing'])
		assert.equal(home.rendering, 'partially-static')
		assert.equal(home.revalidateSeconds, 600)

		assert.equal(byPattern.get('app:/pricing').rendering, 'static')

		const dashboard = byPattern.get('app:/dashboard')
		assert.deepEqual(dashboard.parallelSlots.sort(), ['analytics', 'team'])
		assert.equal(dashboard.sourceKeys.length, 3)
		assert.equal(dashboard.rendering, 'dynamic')

		const blog = byPattern.get('app:/blog/[...slug]')
		assert.equal(blog.dynamic, true)
		assert.deepEqual(blog.prerenderedPaths, [
			'/blog/hello-world',
			'/blog/nested/post'
		])

		assert.equal(
			byPattern.get('app:/docs/[[...slug]]').params[0].kind,
			'optional-catch-all'
		)
		assert.equal(
			byPattern.get('app:/feed/(.)photo/[id]').type,
			'interception'
		)
		assert.equal(byPattern.get('app:/api/health').type, 'api')
		assert.equal(byPattern.get('app:/rss').type, 'route-handler')
		assert.equal(byPattern.get('app:/robots.txt').type, 'metadata')
		assert.equal(byPattern.get('app:/_not-found').type, 'internal')

		assert.equal(byPattern.get('pages:/legacy').type, 'page')
		assert.deepEqual(
			byPattern.get('pages:/legacy/[slug]').prerenderedPaths,
			['/legacy/one']
		)
		assert.equal(byPattern.get('pages:/api/legacy-hello').type, 'api')
		assert.equal(byPattern.get('pages:/_app').type, 'internal')
	})

	test('reads edge middleware matchers', async () => {
		const build = await readNextBuild(FIXTURE)
		assert.equal(build.middleware.present, true)
		assert.equal(build.middleware.runtime, 'edge')
		assert.equal(build.middleware.matchers[0].source, '/dashboard/:path*')
	})

	test('throws a clear error without a build', async () => {
		await assert.rejects(
			() => readNextBuild(path.join(FIXTURE, 'missing')),
			/No production build found/
		)
	})
})

describe('readBundleStats', () => {
	test('reads First Load JS and computes gzip sizes, flagging missing chunks', async () => {
		const stats = await readBundleStats(FIXTURE)
		assert.equal(stats.source, '.next/diagnostics/route-bundle-stats.json')
		assert.equal(stats.routes['/'].firstLoadJsBytes, 72)
		assert.equal(stats.routes['/'].chunkCount, 2)
		assert.ok(stats.routes['/'].firstLoadJsGzipBytes > 0)
		assert.equal(stats.routes['/pricing'].missingChunks, 1)
		assert.equal(stats.routes['/pricing'].firstLoadJsGzipBytes, null)
	})
})
