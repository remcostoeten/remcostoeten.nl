import { spawn } from 'node:child_process'
import { createWriteStream } from 'node:fs'
import { registerCleanup } from '../shared/process.mjs'

/**
 * @name checkServer
 * @description Requests the base URL once and reports whether a server
 * answered, without following redirects.
 *
 * @example
 * const { ok, status } = await checkServer('http://localhost:3000', 5000)
 */
export async function checkServer(baseUrl, timeoutMs) {
	try {
		const response = await fetch(baseUrl, {
			redirect: 'manual',
			signal: AbortSignal.timeout(timeoutMs)
		})
		await response.arrayBuffer()
		return {
			ok: true,
			status: response.status,
			poweredBy: response.headers.get('x-powered-by'),
			server: response.headers.get('server')
		}
	} catch (error) {
		return { ok: false, error: error.cause?.code ?? error.message }
	}
}

/**
 * @name probeRoute
 * @description Fetches a route without following redirects. Doubles as a
 * warm-up request before measuring. Returns status, redirect target and
 * timing.
 *
 * @example
 * const probe = await probeRoute('http://localhost:3000/pricing', { cookieHeader: null, timeoutMs: 30000 })
 */
export async function probeRoute(url, { cookieHeader, timeoutMs }) {
	const started = performance.now()
	try {
		const response = await fetch(url, {
			redirect: 'manual',
			headers: cookieHeader ? { cookie: cookieHeader } : {},
			signal: AbortSignal.timeout(timeoutMs)
		})
		await response.arrayBuffer()
		const location = response.headers.get('location')
		return {
			ok: true,
			status: response.status,
			location: location ? new URL(location, url).toString() : null,
			durationMs: Math.round(performance.now() - started),
			contentType: response.headers.get('content-type')
		}
	} catch (error) {
		return {
			ok: false,
			error: error.cause?.code ?? error.message,
			durationMs: Math.round(performance.now() - started)
		}
	}
}

/**
 * @name startServer
 * @description Starts the production server in its own process group, logs
 * its output to a file and waits until the base URL answers. The server is
 * stopped on cleanup.
 *
 * @example
 * const server = await startServer({ command: ['bun', 'run', 'start'], cwd, baseUrl, logPath, timeoutMs: 90000 })
 * await server.stop()
 */
export async function startServer({
	command,
	cwd,
	baseUrl,
	logPath,
	timeoutMs,
	env
}) {
	const logStream = createWriteStream(logPath, { flags: 'a' })
	const [executable, ...args] = command
	const child = spawn(executable, args, {
		cwd,
		env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', ...env },
		detached: true,
		stdio: ['ignore', 'pipe', 'pipe']
	})
	child.stdout.pipe(logStream)
	child.stderr.pipe(logStream)

	let exited = false
	const exitPromise = new Promise(resolve => {
		child.on('exit', () => {
			exited = true
			resolve()
		})
	})

	async function stop() {
		if (exited || !child.pid) return
		try {
			process.kill(-child.pid, 'SIGTERM')
		} catch (error) {
			if (error.code !== 'ESRCH') throw error
			return
		}
		await Promise.race([
			exitPromise,
			new Promise(resolve => setTimeout(resolve, 5000))
		])
		if (exited) return
		try {
			process.kill(-child.pid, 'SIGKILL')
		} catch (error) {
			if (error.code !== 'ESRCH') throw error
		}
	}
	const release = registerCleanup(stop)

	const deadline = Date.now() + timeoutMs
	while (Date.now() < deadline) {
		if (exited) {
			release()
			throw new Error(
				`Server command exited before ${baseUrl} answered. See ${logPath}.`
			)
		}
		const check = await checkServer(baseUrl, 2000)
		if (check.ok) {
			return {
				pid: child.pid,
				async stop() {
					await stop()
					release()
				}
			}
		}
		await new Promise(resolve => setTimeout(resolve, 500))
	}
	await stop()
	release()
	throw new Error(
		`Server did not answer at ${baseUrl} within ${timeoutMs} ms. See ${logPath}.`
	)
}
