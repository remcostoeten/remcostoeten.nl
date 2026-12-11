import { spawn } from 'node:child_process'
import { accessSync, constants } from 'node:fs'
import path from 'node:path'

const cleanups = new Set()
const abortController = new AbortController()

/**
 * @name registerCleanup
 * @description Registers an async cleanup (closing a browser, killing a
 * Chrome instance or a started server). Returns a function that unregisters
 * it once the resource was released normally.
 *
 * @example
 * const release = registerCleanup(() => chrome.kill())
 * await chrome.kill()
 * release()
 */
export function registerCleanup(cleanup) {
	cleanups.add(cleanup)
	return () => cleanups.delete(cleanup)
}

/**
 * @name runCleanups
 * @description Runs every registered cleanup once, in reverse registration
 * order, and never throws.
 *
 * @example
 * await runCleanups()
 */
export async function runCleanups() {
	const pending = [...cleanups].reverse()
	cleanups.clear()
	for (const cleanup of pending) {
		try {
			await cleanup()
		} catch (error) {
			process.stderr.write(`cleanup failed: ${error.message}\n`)
		}
	}
}

/**
 * @name abortSignal
 * @description The process-wide signal that turns aborted on SIGINT or
 * SIGTERM, so long loops can stop between tasks.
 *
 * @example
 * if (abortSignal.aborted) break
 */
export const abortSignal = abortController.signal

/**
 * @name installSignalHandlers
 * @description Aborts the run on the first SIGINT/SIGTERM and lets the
 * caller finish writing partial results. A second signal runs cleanups and
 * exits immediately with 130 (SIGINT) or 143 (SIGTERM).
 *
 * @example
 * installSignalHandlers(signal => log.warn(`Received ${signal}`))
 */
export function installSignalHandlers(onFirstSignal) {
	let received = 0
	function handle(signal) {
		received += 1
		if (received === 1) {
			abortController.abort(new Error(`Interrupted by ${signal}`))
			onFirstSignal(signal)
			return
		}
		runCleanups().finally(() =>
			process.exit(signal === 'SIGINT' ? 130 : 143)
		)
	}
	process.on('SIGINT', handle)
	process.on('SIGTERM', handle)
}

/**
 * @name findExecutable
 * @description Finds the first executable from a list of names or absolute
 * paths, searching PATH for bare names.
 *
 * @example
 * findExecutable(['google-chrome-stable', 'chromium'])
 */
export function findExecutable(candidates) {
	const directories = (process.env.PATH ?? '')
		.split(path.delimiter)
		.filter(Boolean)
	for (const candidate of candidates) {
		if (!candidate) continue
		const options = path.isAbsolute(candidate)
			? [candidate]
			: directories.map(directory => path.join(directory, candidate))
		for (const option of options) {
			try {
				accessSync(option, constants.X_OK)
				return option
			} catch {
				continue
			}
		}
	}
	return null
}

/**
 * @name runCommand
 * @description Runs a command without a shell (arguments are passed as an
 * array, so paths with spaces are safe) and collects its output.
 *
 * @example
 * const { code, stdout } = await runCommand('git', ['rev-parse', 'HEAD'], { cwd })
 */
export function runCommand(command, args, options = {}) {
	return new Promise(resolve => {
		const child = spawn(command, args, {
			cwd: options.cwd,
			env: options.env ?? process.env,
			stdio: ['ignore', 'pipe', 'pipe']
		})
		let stdout = ''
		let stderr = ''
		child.stdout.on('data', chunk => {
			stdout += chunk
			options.onOutput?.(String(chunk))
		})
		child.stderr.on('data', chunk => {
			stderr += chunk
			options.onOutput?.(String(chunk))
		})
		child.on('error', error =>
			resolve({ code: -1, stdout, stderr: stderr + error.message })
		)
		child.on('close', code => resolve({ code: code ?? -1, stdout, stderr }))
	})
}
