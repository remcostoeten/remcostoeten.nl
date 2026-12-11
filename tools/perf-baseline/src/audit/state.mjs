import { readJson, writeJson } from '../shared/fs.mjs'

const RERUN_STATUSES = new Set([
	'failed',
	'partial',
	'pending',
	'running',
	'skipped'
])

/**
 * @name createRunState
 * @description Creates the persisted run state with every route and device
 * marked pending.
 *
 * @example
 * const state = createRunState('before', targets, ['mobile', 'desktop'])
 */
export function createRunState(name, targets, devices) {
	const now = new Date().toISOString()
	return {
		schemaVersion: 1,
		name,
		status: 'running',
		startedAt: now,
		updatedAt: now,
		finishedAt: null,
		invocations: [],
		devices,
		targets,
		tasks: Object.fromEntries(
			targets.map(target => [
				target.path,
				Object.fromEntries(
					devices.map(device => [
						device,
						{ status: 'pending', error: null, updatedAt: now }
					])
				)
			])
		)
	}
}

/**
 * @name loadRunState
 * @description Loads run-state.json of an existing baseline, or null.
 *
 * @example
 * const state = await loadRunState(paths.state)
 */
export async function loadRunState(statePath) {
	return readJson(statePath, null)
}

/**
 * @name tasksToRerun
 * @description Lists route paths with at least one device whose status is
 * failed, partial, skipped, pending or still running (an interrupted run).
 *
 * @example
 * tasksToRerun(state, ['mobile']).includes('/pricing')
 */
export function tasksToRerun(state, devices) {
	return Object.entries(state.tasks)
		.filter(([, byDevice]) =>
			devices.some(
				device =>
					!byDevice[device] ||
					RERUN_STATUSES.has(byDevice[device].status)
			)
		)
		.map(([routePath]) => routePath)
}

/**
 * @name createStateWriter
 * @description Returns helpers that update task status and persist the run
 * state after every change, serialized so writes never interleave.
 *
 * @example
 * const writer = createStateWriter(state, paths.state)
 * await writer.setTask('/pricing', 'mobile', 'complete')
 */
export function createStateWriter(state, statePath) {
	let chain = Promise.resolve()
	function persist() {
		state.updatedAt = new Date().toISOString()
		const snapshot = JSON.parse(JSON.stringify(state))
		chain = chain.then(() => writeJson(statePath, snapshot))
		return chain
	}
	return {
		state,
		setTask(routePath, device, status, error = null) {
			state.tasks[routePath] ??= {}
			state.tasks[routePath][device] = {
				status,
				error,
				updatedAt: new Date().toISOString()
			}
			return persist()
		},
		setStatus(status) {
			state.status = status
			if (status !== 'running')
				state.finishedAt = new Date().toISOString()
			return persist()
		},
		persist
	}
}
