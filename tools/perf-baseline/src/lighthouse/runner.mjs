import * as chromeLauncher from 'chrome-launcher'
import lighthouse from 'lighthouse'
import desktopConfig from 'lighthouse/core/config/desktop-config.js'
import { ReportGenerator } from 'lighthouse/report/generator/report-generator.js'
import { REDACTED, redactDeep } from '../shared/redact.mjs'
import { registerCleanup } from '../shared/process.mjs'

const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo']

function withTimeout(promise, milliseconds, label) {
	let timer
	const timeout = new Promise((_, reject) => {
		timer = setTimeout(
			() =>
				reject(
					new Error(`${label} timed out after ${milliseconds} ms`)
				),
			milliseconds
		)
	})
	return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

function buildSettings(config, device, extraHeaders) {
	const overrides = config.lighthouse[device] ?? {}
	const settings = {
		onlyCategories: CATEGORIES,
		throttlingMethod: config.lighthouse.throttlingMethod,
		maxWaitForLoad: config.timeouts.navigationMs,
		output: ['json'],
		logLevel: 'error'
	}
	if (extraHeaders) settings.extraHeaders = extraHeaders
	return { settings, overrides }
}

function mergedConfig(device, overrides) {
	const base =
		device === 'desktop'
			? desktopConfig
			: { extends: 'lighthouse:default', settings: {} }
	const settings = { ...(base.settings ?? {}) }
	if (overrides.throttling && Object.keys(overrides.throttling).length > 0) {
		settings.throttling = {
			...(settings.throttling ?? {}),
			...overrides.throttling
		}
	}
	if (
		overrides.screenEmulation &&
		Object.keys(overrides.screenEmulation).length > 0
	) {
		settings.screenEmulation = {
			...(settings.screenEmulation ?? {}),
			...overrides.screenEmulation
		}
	}
	return { ...base, settings }
}

/**
 * @name sanitizeLhr
 * @description Removes request headers passed to Lighthouse (such as an
 * authentication Cookie) and redacts credential-bearing URL parameters from
 * a Lighthouse result before it is written to disk.
 *
 * @example
 * await writeJson(file, sanitizeLhr(lhr))
 */
export function sanitizeLhr(lhr) {
	const clean = redactDeep(lhr)
	if (clean.configSettings?.extraHeaders) {
		clean.configSettings.extraHeaders = Object.fromEntries(
			Object.keys(clean.configSettings.extraHeaders).map(key => [
				key,
				REDACTED
			])
		)
	}
	return clean
}

/**
 * @name renderLighthouseHtml
 * @description Renders the standard Lighthouse HTML report from a result.
 *
 * @example
 * await writeFile('lighthouse.html', renderLighthouseHtml(sanitizeLhr(lhr)))
 */
export function renderLighthouseHtml(lhr) {
	return ReportGenerator.generateReportHtml(lhr)
}

/**
 * @name runLighthouse
 * @description Launches a fresh headless Chrome, runs one Lighthouse
 * navigation for the given device and kills Chrome again, also on timeout
 * or interruption. Returns { lhr, artifacts } or throws.
 *
 * @example
 * const { lhr } = await runLighthouse({ url, device: 'mobile', config, chromePath })
 */
export async function runLighthouse({
	url,
	device,
	config,
	chromePath,
	extraHeaders
}) {
	const chromeFlags = [
		config.browser.headless ? '--headless=new' : null,
		'--no-first-run',
		'--no-default-browser-check',
		'--disable-extensions',
		'--disable-background-networking',
		...config.browser.args
	].filter(Boolean)

	const chrome = await chromeLauncher.launch({
		chromePath,
		chromeFlags,
		logLevel: 'silent',
		handleSIGINT: false
	})
	let killed = false
	async function kill() {
		if (killed) return
		killed = true
		try {
			chrome.kill()
		} catch (error) {
			process.stderr.write(
				`Could not stop Chrome ${chrome.pid}: ${error.message}\n`
			)
		}
	}
	const release = registerCleanup(kill)
	try {
		const { settings, overrides } = buildSettings(
			config,
			device,
			extraHeaders
		)
		const runnerResult = await withTimeout(
			lighthouse(
				url,
				{ port: chrome.port, ...settings },
				mergedConfig(device, overrides)
			),
			config.timeouts.lighthouseMs,
			`Lighthouse ${device} run for ${url}`
		)
		if (!runnerResult?.lhr) throw new Error('Lighthouse returned no result')
		return {
			lhr: runnerResult.lhr,
			trace: runnerResult.artifacts?.Trace ?? null,
			devtoolsLog: runnerResult.artifacts?.DevtoolsLog ?? null
		}
	} finally {
		await kill()
		release()
	}
}
