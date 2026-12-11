import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { describe, test } from 'node:test'
import {
	DEFAULT_CONFIG,
	loadConfigFile,
	mergeDeep,
	resolveConfig
} from '../src/config.mjs'

describe('mergeDeep', () => {
	test('merges objects and replaces arrays', () => {
		assert.deepEqual(
			mergeDeep(
				{ a: { b: 1, c: 2 }, list: [1, 2] },
				{ a: { c: 3 }, list: [9] }
			),
			{ a: { b: 1, c: 3 }, list: [9] }
		)
	})
})

describe('resolveConfig', () => {
	test('defaults are valid', () => {
		const { config, errors } = resolveConfig({}, {}, '/tmp')
		assert.deepEqual(errors, [])
		assert.equal(config.repeat, 3)
		assert.equal(config.concurrency, 1)
		assert.deepEqual(config.devices, ['mobile', 'desktop'])
		assert.equal(config.viewports.desktop.width, 1440)
		assert.equal(config.viewports.mobile.width, 390)
		assert.equal(config.viewports.mobile.height, 844)
	})

	test('CLI overrides win over the file and keep nested defaults', () => {
		const { config } = resolveConfig(
			{ repeat: 5, screenshots: { afterScroll: true } },
			{ repeat: 2, screenshots: { enabled: true } },
			'/tmp'
		)
		assert.equal(config.repeat, 2)
		assert.deepEqual(config.screenshots, {
			...DEFAULT_CONFIG.screenshots,
			enabled: true,
			afterScroll: true
		})
	})

	test('normalizes the base URL', () => {
		assert.equal(
			resolveConfig({ baseUrl: 'http://localhost:3000/' }, {}, '/tmp')
				.config.baseUrl,
			'http://localhost:3000'
		)
	})

	test('reports invalid values and unknown keys', () => {
		const { errors, warnings } = resolveConfig(
			{
				baseUrl: 'ftp://x',
				repeat: 0,
				concurrency: 20,
				devices: ['tablet'],
				routes: '/',
				dynamicRoutes: { '/a/[b]': '/a/1' },
				lighthouse: { throttlingMethod: 'fast', saveTraces: 'some' },
				timeouts: { navigationMs: -1 },
				auth: { storageState: 'missing.json' },
				unknownKey: true
			},
			{},
			'/tmp'
		)
		for (const fragment of [
			'baseUrl',
			'repeat',
			'concurrency',
			'Unknown device',
			'routes must',
			'dynamicRoutes',
			'throttlingMethod',
			'saveTraces',
			'timeouts.navigationMs',
			'storageState'
		]) {
			assert.ok(
				errors.some(error => error.includes(fragment)),
				fragment
			)
		}
		assert.ok(warnings.some(warning => warning.includes('unknownKey')))
	})

	test('warns about noisy settings', () => {
		const { warnings } = resolveConfig(
			{ repeat: 1, concurrency: 2 },
			{},
			'/tmp'
		)
		assert.ok(warnings.some(warning => warning.includes('noisy')))
		assert.ok(
			warnings.some(warning => warning.includes('parallel Lighthouse'))
		)
	})
})

describe('loadConfigFile', () => {
	test('reads a file from a directory with spaces and rejects invalid JSON', async () => {
		const directory = await mkdtemp(
			path.join(os.tmpdir(), 'perf baseline ')
		)
		await writeFile(
			path.join(directory, 'perf-baseline.config.json'),
			'{ "repeat": 4 }'
		)
		const { fileConfig, configPath } = await loadConfigFile(directory)
		assert.equal(fileConfig.repeat, 4)
		assert.equal(
			configPath,
			path.join(directory, 'perf-baseline.config.json')
		)

		await writeFile(path.join(directory, 'broken.json'), '{ nope')
		await assert.rejects(
			() =>
				loadConfigFile(directory, path.join(directory, 'broken.json')),
			/Invalid JSON/
		)
		await assert.rejects(
			() =>
				loadConfigFile(directory, path.join(directory, 'absent.json')),
			/not found/
		)
	})

	test('returns an empty config when no default file exists', async () => {
		const directory = await mkdtemp(
			path.join(os.tmpdir(), 'perf-baseline-')
		)
		assert.deepEqual(await loadConfigFile(directory), {
			fileConfig: {},
			configPath: null
		})
	})
})
