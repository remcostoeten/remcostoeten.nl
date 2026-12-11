import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { parseCliArgs } from '../src/args.mjs'

describe('parseCliArgs', () => {
	test('help and version', () => {
		assert.equal(parseCliArgs(['--help']).command, 'help')
		assert.equal(parseCliArgs(['-v']).command, 'version')
	})

	test('comparison with --dcompare and --compare', () => {
		const dcompare = parseCliArgs(['--dcompare', 'before', 'after'])
		assert.equal(dcompare.command, 'compare')
		assert.equal(dcompare.before, 'before')
		assert.equal(dcompare.after, 'after')
		assert.equal(parseCliArgs(['--compare', 'a', 'b']).command, 'compare')
		assert.match(
			parseCliArgs(['--dcompare', 'before']).error,
			/exactly two/
		)
		assert.match(parseCliArgs(['--dcompare', 'x', 'x']).error, /itself/)
	})

	test('baseline run with every documented flag', () => {
		const args = parseCliArgs([
			'--name',
			'before',
			'--url',
			'http://localhost:4000',
			'--routes',
			'my routes.txt',
			'--route',
			'/pricing',
			'--route',
			'/about',
			'--repeat',
			'5',
			'--mobile-only',
			'--screenshots',
			'--har',
			'--dry-run'
		])
		assert.equal(args.command, 'run')
		assert.equal(args.name, 'before')
		assert.equal(args.routesFile, 'my routes.txt')
		assert.deepEqual(args.routeArgs, ['/pricing', '/about'])
		assert.equal(args.dryRun, true)
		assert.deepEqual(args.overrides, {
			baseUrl: 'http://localhost:4000',
			repeat: 5,
			devices: ['mobile'],
			screenshots: { enabled: true },
			har: { enabled: true }
		})
		assert.deepEqual(
			parseCliArgs(['--name', 'b', '--desktop-only']).overrides.devices,
			['desktop']
		)
	})

	test('rejects invalid combinations and values', () => {
		assert.match(parseCliArgs([]).error, /Missing --name/)
		assert.match(parseCliArgs(['before']).error, /--name before/)
		assert.match(
			parseCliArgs(['--name', 'b', '--mobile-only', '--desktop-only'])
				.error,
			/cannot be combined/
		)
		assert.match(
			parseCliArgs(['--name', 'b', '--repeat', 'three']).error,
			/integer/
		)
		assert.match(
			parseCliArgs(['--name', 'b', '--route', 'pricing']).error,
			/must be a path/
		)
		assert.match(
			parseCliArgs(['--name', 'b', '--overwrite', '--rerun-failed'])
				.error,
			/pick one/
		)
		assert.match(
			parseCliArgs(['--name', 'b', '--unknown']).error,
			/Unknown option/
		)
	})
})
