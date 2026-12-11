import assert from 'node:assert/strict'
import { mkdtemp } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { describe, test } from 'node:test'
import { deviceStatus } from '../../src/audit/measure-route.mjs'
import {
	createRunState,
	createStateWriter,
	loadRunState,
	tasksToRerun
} from '../../src/audit/state.mjs'
import { DEFAULT_CONFIG } from '../../src/config.mjs'

describe('run state', () => {
	test('persists task updates and finds routes to rerun', async () => {
		const directory = await mkdtemp(path.join(os.tmpdir(), 'perf-state-'))
		const statePath = path.join(directory, 'metadata', 'run-state.json')
		const state = createRunState(
			'before',
			[{ path: '/' }, { path: '/a' }, { path: '/b' }],
			['mobile', 'desktop']
		)
		const writer = createStateWriter(state, statePath)
		await writer.setTask('/', 'mobile', 'complete')
		await writer.setTask('/', 'desktop', 'complete')
		await writer.setTask('/a', 'mobile', 'complete')
		await writer.setTask('/a', 'desktop', 'failed', 'HTTP 500')
		await writer.setStatus('incomplete')

		const loaded = await loadRunState(statePath)
		assert.equal(loaded.status, 'incomplete')
		assert.ok(loaded.finishedAt)
		assert.equal(loaded.tasks['/a'].desktop.error, 'HTTP 500')
		assert.deepEqual(tasksToRerun(loaded, ['mobile', 'desktop']), [
			'/a',
			'/b'
		])
		assert.deepEqual(tasksToRerun(loaded, ['mobile']), ['/b'])
	})
})

describe('deviceStatus', () => {
	const config = structuredClone(DEFAULT_CONFIG)

	test('complete, partial and failed', () => {
		assert.equal(
			deviceStatus({
				lighthouse: { runsSucceeded: 3 },
				browser: {},
				config
			}),
			'complete'
		)
		assert.equal(
			deviceStatus({
				lighthouse: { runsSucceeded: 2 },
				browser: {},
				config
			}),
			'partial'
		)
		assert.equal(
			deviceStatus({
				lighthouse: { runsSucceeded: 3 },
				browser: { error: 'x' },
				config
			}),
			'partial'
		)
		assert.equal(
			deviceStatus({
				lighthouse: { runsSucceeded: 0 },
				browser: { error: 'x' },
				config
			}),
			'failed'
		)
	})

	test('ignores parts that were not requested', () => {
		const noBrowser = { ...config, browserDiagnostics: { enabled: false } }
		assert.equal(
			deviceStatus({
				lighthouse: { runsSucceeded: 3 },
				browser: null,
				config: noBrowser
			}),
			'complete'
		)
		const noLighthouse = { ...config, lighthouse: { enabled: false } }
		assert.equal(
			deviceStatus({
				lighthouse: null,
				browser: {},
				config: noLighthouse
			}),
			'complete'
		)
	})
})
