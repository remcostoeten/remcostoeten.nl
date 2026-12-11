import { existsSync } from 'node:fs'
import { readFile, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { gunzipSync } from 'node:zlib'
import {
	extractLighthouseResult,
	flattenRunMetrics
} from '../lighthouse/extract.mjs'
import { writeFileAtomic, writeGzipJson, writeJson } from '../shared/fs.mjs'
import { abortSignal } from '../shared/process.mjs'
import { median, pickRepresentativeRun } from '../shared/stats.mjs'

function medianOfRuns(runs) {
	const keys = new Set(runs.flatMap(run => Object.keys(run)))
	return Object.fromEntries(
		[...keys].map(key => [key, median(runs.map(run => run[key]))])
	)
}

/**
 * @name measureLighthouse
 * @description Runs Lighthouse `repeat` times for one route and device,
 * saves every run (gzipped), the representative run as lighthouse.json and
 * lighthouse.html, its trace and DevTools log, and returns medians of every
 * numeric metric across successful runs.
 *
 * @example
 * const result = await measureLighthouse({ url, device, config, chromePath, outDir, runner, onRun })
 */
export async function measureLighthouse({
	url,
	device,
	config,
	chromePath,
	outDir,
	runner,
	extraHeaders,
	onRun
}) {
	const runsDir = path.join(outDir, 'runs')
	const runs = []
	const lhrs = []
	for (let index = 0; index < config.repeat; index += 1) {
		if (abortSignal.aborted) break
		onRun?.(index + 1)
		const runNumber = index + 1
		try {
			const { lhr, trace, devtoolsLog } = await runner.runLighthouse({
				url,
				device,
				config,
				chromePath,
				extraHeaders
			})
			const clean = runner.sanitizeLhr(lhr)
			const extracted = extractLighthouseResult(clean)
			await writeGzipJson(
				path.join(runsDir, `run-${runNumber}.json.gz`),
				clean
			)
			if (config.lighthouse.saveTraces !== 'none' && trace) {
				await writeGzipJson(
					path.join(runsDir, `trace-run-${runNumber}.json.gz`),
					runner.sanitizeLhr(trace)
				)
			}
			if (config.lighthouse.saveTraces !== 'none' && devtoolsLog) {
				await writeGzipJson(
					path.join(runsDir, `devtoolslog-run-${runNumber}.json.gz`),
					runner.sanitizeLhr({ log: devtoolsLog }).log
				)
			}
			runs.push({
				run: runNumber,
				ok: extracted.ok,
				error: extracted.runtimeError
					? `${extracted.runtimeError.code}: ${extracted.runtimeError.message}`
					: null,
				warnings: extracted.runWarnings,
				metrics: flattenRunMetrics(extracted)
			})
			lhrs.push(extracted.ok ? { run: runNumber, extracted } : null)
		} catch (error) {
			runs.push({
				run: runNumber,
				ok: false,
				error: error.message,
				warnings: [],
				metrics: null
			})
			lhrs.push(null)
		}
	}

	const successful = runs.filter(run => run.ok)
	const result = {
		runsAttempted: runs.length,
		runsSucceeded: successful.length,
		runs,
		median:
			successful.length > 0
				? medianOfRuns(successful.map(run => run.metrics))
				: {},
		aggregation: `median of ${successful.length} successful run(s)`,
		representativeRun: null,
		representative: null,
		reports: {}
	}
	if (successful.length === 0) return result

	const index = pickRepresentativeRun(
		runs.map(run => (run.ok ? run.metrics : null))
	)
	const chosen = lhrs[index]
	result.representativeRun = chosen.run
	result.representative = chosen.extracted

	const lhr = JSON.parse(
		gunzipSync(
			await readFile(path.join(runsDir, `run-${chosen.run}.json.gz`))
		).toString('utf8')
	)
	await writeFileAtomic(
		path.join(outDir, 'lighthouse.json'),
		JSON.stringify(lhr)
	)
	await writeFile(
		path.join(outDir, 'lighthouse.html'),
		runner.renderLighthouseHtml(lhr)
	)
	result.reports = {
		json: 'lighthouse.json',
		html: 'lighthouse.html',
		runs: 'runs/'
	}

	for (const [prefix, target] of [
		['trace', 'trace.json.gz'],
		['devtoolslog', 'devtoolslog.json.gz']
	]) {
		const source = path.join(runsDir, `${prefix}-run-${chosen.run}.json.gz`)
		if (!existsSync(source)) continue
		if (config.lighthouse.saveTraces === 'median') {
			await rename(source, path.join(outDir, target))
			for (const run of runs) {
				if (run.run !== chosen.run)
					await rm(
						path.join(runsDir, `${prefix}-run-${run.run}.json.gz`),
						{ force: true }
					)
			}
		}
		result.reports[prefix] =
			config.lighthouse.saveTraces === 'median'
				? target
				: `runs/${prefix}-run-${chosen.run}.json.gz`
	}
	return result
}

/**
 * @name deviceStatus
 * @description Derives a device status from Lighthouse and browser results:
 * complete when everything requested succeeded, partial when some runs or
 * the browser capture failed, failed when nothing was measured.
 *
 * @example
 * deviceStatus({ lighthouse, browser, config }) === 'complete'
 */
export function deviceStatus({ lighthouse, browser, config }) {
	const lighthouseWanted = config.lighthouse.enabled
	const browserWanted = config.browserDiagnostics.enabled
	const lighthouseOk =
		!lighthouseWanted ||
		(lighthouse && lighthouse.runsSucceeded === config.repeat)
	const lighthouseAny =
		lighthouseWanted && lighthouse && lighthouse.runsSucceeded > 0
	const browserOk = !browserWanted || (browser && !browser.error)
	if (lighthouseOk && browserOk) return 'complete'
	if (lighthouseAny || (browserWanted && browser && !browser.error))
		return 'partial'
	return 'failed'
}

/**
 * @name writeDeviceResult
 * @description Writes result.json for one route and device.
 *
 * @example
 * await writeDeviceResult(outDir, result)
 */
export async function writeDeviceResult(outDir, result) {
	await writeJson(path.join(outDir, 'result.json'), result)
}
