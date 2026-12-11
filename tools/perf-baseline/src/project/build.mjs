import { createWriteStream, existsSync, statSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { stripAnsi } from '../shared/ui.mjs'
import { runCommand } from '../shared/process.mjs'

const ROUTE_SYMBOLS = {
	'○': 'static',
	'●': 'ssg',
	'◐': 'partial-prerender',
	ƒ: 'dynamic',
	λ: 'dynamic',
	ℇ: 'edge'
}

// Matches a route line in the Next.js build table, such as "├ ◐ /blog/[...slug]   1h   1y".
const ROUTE_LINE = /^\s*[┌├└│]\s+([○●◐ƒλℇ])\s+(\/\S*)(.*)$/

/**
 * @name commandFromConfig
 * @description Normalizes a configured command (array of arguments, or a
 * string split on whitespace) into [command, ...args].
 *
 * @example
 * commandFromConfig('bun run build:next', fallback).length === 3
 */
export function commandFromConfig(value, fallback) {
	if (Array.isArray(value) && value.length > 0) return value.map(String)
	if (typeof value === 'string' && value.trim())
		return value.trim().split(/\s+/)
	return fallback
}

/**
 * @name nextBinary
 * @description Path of the project's local next binary.
 *
 * @example
 * nextBinary('/repo') === '/repo/node_modules/.bin/next'
 */
export function nextBinary(projectRoot) {
	return path.join(projectRoot, 'node_modules', '.bin', 'next')
}

/**
 * @name parseBuildOutput
 * @description Parses the route table printed by `next build` into route,
 * rendering classification and any remaining size columns. Lines that do not
 * match are ignored.
 *
 * @example
 * parseBuildOutput('├ ○ /about  1h').routes[0].rendering === 'static'
 */
export function parseBuildOutput(output) {
	const routes = []
	for (const rawLine of stripAnsi(output).split(/\r?\n/)) {
		const match = ROUTE_LINE.exec(rawLine)
		if (!match) continue
		const columns = match[3]
			.trim()
			.split(/\s{2,}/)
			.filter(Boolean)
		routes.push({
			route: match[2],
			symbol: match[1],
			rendering: ROUTE_SYMBOLS[match[1]],
			columns
		})
	}
	const compiled =
		/Compiled successfully in ([\d.]+\s*m?s)/.exec(
			stripAnsi(output)
		)?.[1] ?? null
	return { routes, compiledIn: compiled }
}

/**
 * @name runBuild
 * @description Runs the build command, streams its output to a log file and
 * returns duration, exit code and the parsed route table.
 *
 * @example
 * const build = await runBuild({ projectRoot, command: ['bun', 'run', 'build:next'], logPath })
 */
export async function runBuild({ projectRoot, command, logPath, onOutput }) {
	const stream = createWriteStream(logPath)
	const started = Date.now()
	const [executable, ...args] = command
	const result = await runCommand(executable, args, {
		cwd: projectRoot,
		env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
		onOutput: chunk => {
			stream.write(stripAnsi(chunk))
			onOutput?.(chunk)
		}
	})
	await new Promise(resolve => stream.end(resolve))
	const parsed = parseBuildOutput(result.stdout + result.stderr)
	return {
		command,
		exitCode: result.code,
		durationMs: Date.now() - started,
		compiledIn: parsed.compiledIn,
		routeTable: parsed.routes,
		log: path.basename(logPath)
	}
}

async function directorySize(directory) {
	if (!existsSync(directory)) return null
	let total = 0
	const entries = await readdir(directory, {
		withFileTypes: true,
		recursive: true
	})
	for (const entry of entries) {
		if (!entry.isFile()) continue
		total += statSync(
			path.join(entry.parentPath ?? entry.path, entry.name)
		).size
	}
	return total
}

/**
 * @name readBuildSizes
 * @description Measures the on-disk size of the client chunk directory and
 * the server output directory of the build.
 *
 * @example
 * const sizes = await readBuildSizes('/repo/.next')
 */
export async function readBuildSizes(distDir) {
	return {
		clientStaticChunksBytes: await directorySize(
			path.join(distDir, 'static', 'chunks')
		),
		clientStaticCssBytes: await directorySize(
			path.join(distDir, 'static', 'css')
		),
		serverBytes: await directorySize(path.join(distDir, 'server')),
		note: 'Uncompressed bytes on disk, measured by perf-baseline.'
	}
}

/**
 * @name newestSourceChange
 * @description Returns the newest modification time of files below the
 * given source folders, skipping node_modules and build output. Used to warn
 * when the build is older than the code.
 *
 * @example
 * const newest = await newestSourceChange('/repo', ['src', 'app'])
 */
export async function newestSourceChange(projectRoot, folders) {
	let newest = null
	for (const folder of folders) {
		const directory = path.join(projectRoot, folder)
		if (!existsSync(directory)) continue
		const entries = await readdir(directory, {
			withFileTypes: true,
			recursive: true
		})
		for (const entry of entries) {
			if (!entry.isFile()) continue
			const parent = entry.parentPath ?? entry.path
			if (
				parent.includes(`${path.sep}node_modules`) ||
				parent.includes(`${path.sep}.next`)
			)
				continue
			const filePath = path.join(parent, entry.name)
			const modified = statSync(filePath).mtimeMs
			if (!newest || modified > newest.mtimeMs)
				newest = {
					file: path.relative(projectRoot, filePath),
					mtimeMs: modified
				}
		}
	}
	return newest
}
