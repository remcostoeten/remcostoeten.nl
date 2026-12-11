import { existsSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { readJson } from '../shared/fs.mjs'
import { runCommand } from '../shared/process.mjs'

const LOCKFILES = [
	['bun.lock', 'bun'],
	['bun.lockb', 'bun'],
	['pnpm-lock.yaml', 'pnpm'],
	['yarn.lock', 'yarn'],
	['package-lock.json', 'npm']
]

/**
 * @name findProjectRoot
 * @description Walks up from a directory to the nearest package.json that
 * depends on "next". Returns null when there is none.
 *
 * @example
 * const root = await findProjectRoot(process.cwd())
 */
export async function findProjectRoot(startDir) {
	let current = path.resolve(startDir)
	while (true) {
		const manifestPath = path.join(current, 'package.json')
		if (existsSync(manifestPath)) {
			const manifest = await readJson(manifestPath, null)
			if (manifest?.dependencies?.next || manifest?.devDependencies?.next)
				return current
		}
		const parent = path.dirname(current)
		if (parent === current) return null
		current = parent
	}
}

/**
 * @name detectPackageManager
 * @description Detects the package manager from the packageManager field or
 * a lockfile.
 *
 * @example
 * detectPackageManager('/repo', { packageManager: 'bun@1.3.11' }).name === 'bun'
 */
export function detectPackageManager(projectRoot, manifest) {
	if (typeof manifest?.packageManager === 'string') {
		const [name, version] = manifest.packageManager.split('@')
		return {
			name,
			version: version ?? null,
			source: 'package.json packageManager'
		}
	}
	for (const [file, name] of LOCKFILES) {
		if (existsSync(path.join(projectRoot, file)))
			return { name, version: null, source: file }
	}
	return { name: 'npm', version: null, source: 'default' }
}

async function installedVersion(projectRoot, packageName) {
	const manifest = await readJson(
		path.join(projectRoot, 'node_modules', packageName, 'package.json'),
		null
	)
	return manifest?.version ?? null
}

function declaredVersion(manifest, packageName) {
	return (
		manifest?.dependencies?.[packageName] ??
		manifest?.devDependencies?.[packageName] ??
		null
	)
}

/**
 * @name readEnvironment
 * @description Collects Node, OS, hardware, package manager and installed
 * framework versions. Installed versions come from node_modules; declared
 * ranges from package.json are reported separately.
 *
 * @example
 * const environment = await readEnvironment('/repo', { chromeVersion: '157.0' })
 */
export async function readEnvironment(projectRoot, extra = {}) {
	const manifest = await readJson(path.join(projectRoot, 'package.json'), {})
	const toolRoot = path.resolve(import.meta.dirname, '..', '..')
	const packages = {}
	for (const name of ['next', 'react', 'react-dom', 'typescript']) {
		packages[name] = {
			installed: await installedVersion(projectRoot, name),
			declared: declaredVersion(manifest, name)
		}
	}
	const cpus = os.cpus()
	return {
		collectedAt: new Date().toISOString(),
		project: {
			name: manifest.name ?? path.basename(projectRoot),
			root: projectRoot,
			engines: manifest.engines ?? null
		},
		node: process.version,
		packageManager: detectPackageManager(projectRoot, manifest),
		packages,
		tooling: {
			perfBaseline:
				(await readJson(path.join(toolRoot, 'package.json'), {}))
					.version ?? null,
			lighthouse: await installedVersion(toolRoot, 'lighthouse'),
			playwrightCore: await installedVersion(toolRoot, 'playwright-core'),
			chromePath: extra.chromePath ?? null,
			chromeVersion: extra.chromeVersion ?? null
		},
		system: {
			platform: process.platform,
			release: os.release(),
			arch: process.arch,
			cpuModel: cpus[0]?.model ?? null,
			cpuCount: cpus.length,
			totalMemoryBytes: os.totalmem(),
			freeMemoryBytesAtStart: os.freemem(),
			loadAverageAtStart: os.loadavg()
		},
		measurement: {
			lab: 'All values are lab measurements from this machine. No field (CrUX/RUM) data is collected.'
		}
	}
}

function sanitizeRemote(remote) {
	if (!remote) return null
	try {
		const url = new URL(remote)
		url.username = ''
		url.password = ''
		return url.toString()
	} catch {
		return remote.replace(/\/\/[^@/]+@/, '//')
	}
}

/**
 * @name readGitInfo
 * @description Reads branch, commit, commit date, remote (credentials
 * stripped) and working tree state. Never modifies the repository.
 *
 * @example
 * const git = await readGitInfo('/repo')
 * git.commit
 */
export async function readGitInfo(projectRoot) {
	const git = args => runCommand('git', args, { cwd: projectRoot })
	const inside = await git(['rev-parse', '--is-inside-work-tree'])
	if (inside.code !== 0) return { isRepository: false }
	const [branch, commit, date, subject, status, remote] = await Promise.all([
		git(['rev-parse', '--abbrev-ref', 'HEAD']),
		git(['rev-parse', 'HEAD']),
		git(['log', '-1', '--format=%cI']),
		git(['log', '-1', '--format=%s']),
		git(['status', '--porcelain']),
		git(['remote', 'get-url', 'origin'])
	])
	const changed = status.stdout.split('\n').filter(Boolean)
	return {
		isRepository: true,
		branch: branch.stdout.trim() || null,
		commit: commit.stdout.trim() || null,
		commitDate: date.stdout.trim() || null,
		subject: subject.stdout.trim() || null,
		remote: remote.code === 0 ? sanitizeRemote(remote.stdout.trim()) : null,
		dirty: changed.length > 0,
		changedFileCount: changed.length,
		changedFiles: changed.slice(0, 100).map(line => line.slice(3))
	}
}
