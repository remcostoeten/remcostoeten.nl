import { existsSync } from 'node:fs'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { gzipSync } from 'node:zlib'

/**
 * @name writeJson
 * @description Writes pretty JSON atomically through a temporary file so an
 * interrupted run never leaves a half-written file behind.
 *
 * @example
 * await writeJson('/out/summary.json', summary)
 */
export async function writeJson(filePath, data) {
	await writeFileAtomic(filePath, `${JSON.stringify(data, null, '\t')}\n`)
}

/**
 * @name writeFileAtomic
 * @description Writes a file through a temporary sibling and a rename.
 *
 * @example
 * await writeFileAtomic('/out/report.html', html)
 */
export async function writeFileAtomic(filePath, contents) {
	await mkdir(path.dirname(filePath), { recursive: true })
	const temporary = `${filePath}.${process.pid}.tmp`
	await writeFile(temporary, contents)
	await rename(temporary, filePath)
}

/**
 * @name writeGzipJson
 * @description Writes compact gzipped JSON, used for large Lighthouse runs
 * and traces.
 *
 * @example
 * await writeGzipJson('/out/runs/run-1.json.gz', lhr)
 */
export async function writeGzipJson(filePath, data) {
	await writeFileAtomic(filePath, gzipSync(JSON.stringify(data)))
}

/**
 * @name readJson
 * @description Reads and parses a JSON file. Returns the fallback when the
 * file does not exist; throws a descriptive error when it is invalid.
 *
 * @example
 * const manifest = await readJson('.next/routes-manifest.json', null)
 */
export async function readJson(filePath, fallback) {
	if (!existsSync(filePath)) {
		if (fallback !== undefined) return fallback
		throw new Error(`File not found: ${filePath}`)
	}
	const text = await readFile(filePath, 'utf8')
	try {
		return JSON.parse(text)
	} catch (error) {
		throw new Error(`Invalid JSON in ${filePath}: ${error.message}`, {
			cause: error
		})
	}
}

/**
 * @name relativeTo
 * @description Returns a POSIX-style relative path for use in reports.
 *
 * @example
 * relativeTo('/repo/timings_refactor/before', '/repo/timings_refactor/before/routes/home') === 'routes/home'
 */
export function relativeTo(from, to) {
	return path.relative(from, to).split(path.sep).join('/')
}
