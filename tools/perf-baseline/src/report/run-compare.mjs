import { existsSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { UsageError } from '../shared/errors.mjs'
import { findProjectRoot } from '../project/environment.mjs'
import { readJson, relativeTo, writeJson } from '../shared/fs.mjs'
import {
	resolveComparisonDir,
	resolveOutputPaths,
	validateBaselineName
} from '../shared/paths.mjs'
import { log } from '../shared/ui.mjs'
import { compareSummaries } from './compare.mjs'
import {
	printComparison,
	renderComparisonCsv,
	renderComparisonHtml,
	renderComparisonMarkdown
} from './render.mjs'
import { validateSummary } from './summary.mjs'

async function loadSummary(projectRoot, name) {
	const nameError = validateBaselineName(name)
	if (nameError) throw new UsageError(nameError)
	const file = path.join(
		resolveOutputPaths(projectRoot, name).summaries,
		'summary.json'
	)
	if (!existsSync(file)) {
		throw new UsageError(
			`No summary for baseline "${name}" at ${file}. Run: perf-baseline --name ${name}`
		)
	}
	const summary = await readJson(file)
	const problems = validateSummary(summary)
	if (problems.length > 0)
		throw new Error(
			`${file} is not a valid perf-baseline summary:\n  - ${problems.join('\n  - ')}`
		)
	return summary
}

/**
 * @name runCompare
 * @description Compares two saved baselines and writes comparison.json,
 * comparison.csv, comparison.html and comparison.md. Returns the exit code.
 *
 * @example
 * const code = await runCompare({ before: 'before', after: 'after' })
 */
export async function runCompare(options) {
	const startDir = options.projectDir
		? path.resolve(options.projectDir)
		: process.cwd()
	const projectRoot = (await findProjectRoot(startDir)) ?? startDir
	const before = await loadSummary(projectRoot, options.before)
	const after = await loadSummary(projectRoot, options.after)
	const comparison = compareSummaries(before, after)
	if (comparison.devices.length === 0) {
		throw new UsageError(
			`Baselines share no device: ${before.settings.devices.join(', ')} vs ${after.settings.devices.join(', ')}.`
		)
	}

	const outDir = resolveComparisonDir(
		projectRoot,
		options.before,
		options.after
	)
	await writeJson(path.join(outDir, 'comparison.json'), comparison)
	await writeFile(
		path.join(outDir, 'comparison.csv'),
		renderComparisonCsv(comparison)
	)
	await writeFile(
		path.join(outDir, 'comparison.html'),
		renderComparisonHtml(comparison)
	)
	await writeFile(
		path.join(outDir, 'comparison.md'),
		renderComparisonMarkdown(comparison)
	)

	printComparison(comparison)
	log.step('Reports')
	for (const file of [
		'comparison.html',
		'comparison.md',
		'comparison.csv',
		'comparison.json'
	]) {
		log.detail(relativeTo(process.cwd(), path.join(outDir, file)))
	}
	return 0
}
