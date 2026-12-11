import { existsSync } from 'node:fs'
import { mkdir, readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright-core'
import { writeJson } from '../shared/fs.mjs'
import { registerCleanup } from '../shared/process.mjs'
import { redactText, redactUrl } from '../shared/redact.mjs'
import { redactHar, summarizeHar } from './har.mjs'
import {
	collectInteractions,
	collectProbe,
	installProbe
} from './page-probe.mjs'

const TEXT_TYPES = new Set(['document', 'script', 'stylesheet', 'fetch', 'xhr'])
const LEGACY_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/bmp']
const DEFAULT_INTERACTIONS = [
	{ type: 'press', key: 'Tab' },
	{ type: 'press', key: 'Tab' },
	{ type: 'press', key: 'Escape' }
]

/**
 * @name launchBrowser
 * @description Launches one Playwright Chromium (using the same Chrome binary
 * as Lighthouse) and registers it for cleanup on interruption.
 *
 * @example
 * const browser = await launchBrowser({ config, chromePath })
 */
export async function launchBrowser({ config, chromePath }) {
	const browser = await chromium.launch({
		executablePath: chromePath,
		headless: config.browser.headless,
		args: config.browser.args,
		handleSIGINT: false,
		handleSIGTERM: false
	})
	const release = registerCleanup(() => browser.close())
	return {
		browser,
		version: browser.version(),
		async close() {
			await browser.close()
			release()
		}
	}
}

async function waitForNetworkQuiet(tracker, { quietWindowMs, timeoutMs }) {
	const deadline = Date.now() + timeoutMs
	let quietSince = tracker.inflight.size === 0 ? Date.now() : null
	while (Date.now() < deadline) {
		if (tracker.inflight.size === 0) {
			quietSince ??= Date.now()
			if (Date.now() - quietSince >= quietWindowMs) return true
		} else {
			quietSince = null
		}
		await new Promise(resolve => setTimeout(resolve, 50))
	}
	return false
}

async function waitForReadiness(page, tracker, config) {
	const started = Date.now()
	const steps = {}
	const budget = () =>
		Math.max(1000, config.timeouts.readinessMs - (Date.now() - started))
	if (config.browserDiagnostics.readySelector) {
		try {
			await page.waitForSelector(
				config.browserDiagnostics.readySelector,
				{ state: 'visible', timeout: budget() }
			)
			steps.readySelector = 'visible'
		} catch {
			steps.readySelector = 'timed out'
		}
	}
	try {
		await page.evaluate(() => document.fonts.ready.then(() => true))
		steps.fonts = 'ready'
	} catch (error) {
		steps.fonts = `failed: ${error.message}`
	}
	steps.networkQuiet = (await waitForNetworkQuiet(tracker, {
		quietWindowMs: config.timeouts.quietWindowMs,
		timeoutMs: budget()
	}))
		? 'reached'
		: 'timed out (long-lived requests still open)'
	await page.evaluate(
		() =>
			new Promise(resolve =>
				requestAnimationFrame(() =>
					requestAnimationFrame(() => resolve(true))
				)
			)
	)
	steps.waitedMs = Date.now() - started
	return steps
}

async function autoScroll(page) {
	await page.evaluate(async () => {
		const step = Math.max(200, Math.floor(window.innerHeight * 0.8))
		for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
			window.scrollTo(0, y)
			await new Promise(resolve => setTimeout(resolve, 120))
		}
		window.scrollTo(0, document.documentElement.scrollHeight)
		await new Promise(resolve => setTimeout(resolve, 300))
		window.scrollTo(0, 0)
	})
}

async function runInteractions(page, steps) {
	for (const step of steps) {
		if (step.type === 'press') await page.keyboard.press(step.key)
		else if (step.type === 'click')
			await page.click(step.selector, { timeout: 5000 })
		else if (step.type === 'hover')
			await page.hover(step.selector, { timeout: 5000 })
		else if (step.type === 'type')
			await page.fill(step.selector, step.text ?? '', { timeout: 5000 })
		else throw new Error(`Unknown interaction type "${step.type}"`)
		await page.waitForTimeout(250)
	}
	await page.waitForTimeout(500)
	return page.evaluate(collectInteractions)
}

function cdpMetricsToObject(metrics) {
	const map = Object.fromEntries(
		metrics.map(metric => [metric.name, metric.value])
	)
	const ms = name =>
		typeof map[name] === 'number' ? Math.round(map[name] * 1000) : null
	return {
		scriptDurationMs: ms('ScriptDuration'),
		taskDurationMs: ms('TaskDuration'),
		layoutDurationMs: ms('LayoutDuration'),
		recalcStyleDurationMs: ms('RecalcStyleDuration'),
		layoutCount: map.LayoutCount ?? null,
		jsHeapUsedBytes: map.JSHeapUsedSize ?? null,
		jsHeapTotalBytes: map.JSHeapTotalSize ?? null,
		nodes: map.Nodes ?? null,
		documents: map.Documents ?? null
	}
}

function deliveryFindings(responses, baseOrigin) {
	const findings = {
		uncompressed: [],
		weakStaticCaching: [],
		legacyImageFormats: []
	}
	for (const response of responses) {
		let origin
		try {
			origin = new URL(response.url).origin
		} catch {
			continue
		}
		const sameOrigin = origin === baseOrigin
		const length = Number(response.contentLength)
		if (
			sameOrigin &&
			response.status === 200 &&
			TEXT_TYPES.has(response.resourceType) &&
			!response.contentEncoding &&
			Number.isFinite(length) &&
			length > 1024
		) {
			findings.uncompressed.push({
				url: response.url,
				bytes: length,
				contentType: response.contentType
			})
		}
		if (
			sameOrigin &&
			new URL(response.url).pathname.startsWith('/_next/static/') &&
			response.status === 200
		) {
			const cacheControl = response.cacheControl ?? ''
			const maxAge = Number(/max-age=(\d+)/.exec(cacheControl)?.[1] ?? 0)
			if (!cacheControl.includes('immutable') && maxAge < 31536000) {
				findings.weakStaticCaching.push({
					url: response.url,
					cacheControl: response.cacheControl
				})
			}
		}
		if (
			response.resourceType === 'image' &&
			LEGACY_IMAGE_TYPES.some(type =>
				(response.contentType ?? '').startsWith(type)
			) &&
			Number.isFinite(length) &&
			length > 50 * 1024
		) {
			findings.legacyImageFormats.push({
				url: response.url,
				bytes: length,
				contentType: response.contentType
			})
		}
	}
	return findings
}

function mobileUserAgent(browserVersion) {
	return `Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${browserVersion} Mobile Safari/537.36`
}

function contextOptions(config, device, storageState, harPath, browserVersion) {
	const viewport = config.viewports[device]
	const options = {
		viewport: { width: viewport.width, height: viewport.height },
		deviceScaleFactor: viewport.deviceScaleFactor ?? 1,
		isMobile: Boolean(viewport.isMobile),
		hasTouch: Boolean(viewport.hasTouch),
		locale: 'en-US',
		timezoneId: 'UTC',
		colorScheme: 'light',
		reducedMotion: 'no-preference',
		serviceWorkers: 'block',
		ignoreHTTPSErrors: false
	}
	if (viewport.userAgent) options.userAgent = viewport.userAgent
	else if (viewport.isMobile)
		options.userAgent = mobileUserAgent(browserVersion)
	if (storageState) options.storageState = storageState
	if (harPath)
		options.recordHar = { path: harPath, mode: 'full', content: 'omit' }
	return options
}

/**
 * @name captureRoute
 * @description Opens one route in a fresh Playwright context for a device,
 * waits for application readiness, and records browser diagnostics,
 * screenshots, an optional redacted HAR and optional scripted interaction
 * latency into the device folder. Returns the diagnostics object.
 *
 * @example
 * const diagnostics = await captureRoute({ browser, url, device: 'mobile', config, outDir, useAuth: false })
 */
export async function captureRoute({
	browser,
	url,
	device,
	config,
	outDir,
	useAuth,
	routePath
}) {
	const baseOrigin = new URL(config.baseUrl).origin
	const harPath = config.har.enabled ? path.join(outDir, 'network.har') : null
	const screenshotDir = path.join(outDir, 'screenshots')
	const context = await browser.newContext(
		contextOptions(
			config,
			device,
			useAuth ? config.auth.storageState : null,
			harPath,
			browser.version()
		)
	)
	const release = registerCleanup(() => context.close())
	const consoleMessages = []
	const pageErrors = []
	const failedRequests = []
	const responses = []
	const tracker = { inflight: new Set(), total: 0 }
	const startedAt = new Date().toISOString()
	let contextClosed = false

	try {
		await context.addInitScript(installProbe)
		const page = await context.newPage()
		page.setDefaultTimeout(config.timeouts.navigationMs)

		page.on('console', message => {
			if (message.type() !== 'error' && message.type() !== 'warning')
				return
			consoleMessages.push({
				type: message.type(),
				text: redactText(message.text()).slice(0, 2000),
				url: redactUrl(message.location()?.url ?? '') || null
			})
		})
		page.on('pageerror', error => {
			pageErrors.push({
				message: redactText(error.message).slice(0, 2000),
				name: error.name
			})
		})
		page.on('request', request => {
			const type = request.resourceType()
			if (type === 'eventsource' || type === 'websocket') return
			tracker.inflight.add(request)
			tracker.total += 1
		})
		page.on('requestfinished', request => tracker.inflight.delete(request))
		page.on('requestfailed', request => {
			tracker.inflight.delete(request)
			failedRequests.push({
				url: redactUrl(request.url()),
				resourceType: request.resourceType(),
				failure: request.failure()?.errorText ?? 'failed'
			})
		})
		page.on('response', response => {
			const headers = response.headers()
			const record = {
				url: redactUrl(response.url()),
				status: response.status(),
				resourceType: response.request().resourceType(),
				contentType: headers['content-type'] ?? null,
				contentEncoding: headers['content-encoding'] ?? null,
				cacheControl: headers['cache-control'] ?? null,
				contentLength: headers['content-length'] ?? null
			}
			responses.push(record)
			if (record.status >= 400) {
				failedRequests.push({
					url: record.url,
					resourceType: record.resourceType,
					failure: `HTTP ${record.status}`
				})
			}
		})

		const cdp = await context.newCDPSession(page)
		await cdp.send('Performance.enable')

		const navigationStart = Date.now()
		const response = await page.goto(url, {
			waitUntil: 'load',
			timeout: config.timeouts.navigationMs
		})
		const loadMs = Date.now() - navigationStart
		const status = response?.status() ?? null
		const documentHeaders = response ? await response.allHeaders() : {}
		const readiness = await waitForReadiness(page, tracker, config)
		const probe = await page.evaluate(collectProbe)
		const cdpMetrics = cdpMetricsToObject(
			(await cdp.send('Performance.getMetrics')).metrics
		)

		const screenshots = []
		if (config.screenshots.enabled) {
			await mkdir(screenshotDir, { recursive: true })
			const shot = async (file, fullPage) => {
				await page.screenshot({
					path: path.join(screenshotDir, file),
					fullPage,
					animations: 'disabled',
					caret: 'hide'
				})
				screenshots.push({
					file: `screenshots/${file}`,
					fullPage,
					afterScroll: file.includes('after-scroll')
				})
			}
			if (config.screenshots.viewport) await shot('viewport.png', false)
			if (config.screenshots.fullPage) await shot('full-page.png', true)
			if (config.screenshots.afterScroll) {
				await autoScroll(page)
				await waitForNetworkQuiet(tracker, {
					quietWindowMs: config.timeouts.quietWindowMs,
					timeoutMs: 5000
				})
				await shot('viewport-after-scroll.png', false)
				await shot('full-page-after-scroll.png', true)
			}
		}

		let interactions = null
		if (config.interactions.enabled) {
			const steps =
				config.interactions.routes[routePath] ?? DEFAULT_INTERACTIONS
			try {
				const entries = await runInteractions(page, steps)
				interactions = {
					label: 'Lab interaction latency from scripted Playwright input (Event Timing API). Not field INP.',
					steps,
					usedDefaultSteps: !config.interactions.routes[routePath],
					count: entries.length,
					maxLatencyMs:
						entries.length > 0
							? Math.max(
									...entries.map(entry => entry.durationMs)
								)
							: null,
					entries
				}
			} catch (error) {
				interactions = { error: error.message }
			}
		}

		const finalUrl = redactUrl(page.url())
		await context.close()
		contextClosed = true
		release()

		let network = null
		if (harPath && existsSync(harPath)) {
			const raw = JSON.parse(await readFile(harPath, 'utf8'))
			const redacted = redactHar(raw)
			await writeJson(harPath, redacted)
			network = summarizeHar(redacted, {
				baseUrl: config.baseUrl,
				slowRequestMs: config.har.slowRequestMs
			})
			await writeJson(path.join(outDir, 'network-summary.json'), network)
		}

		if (screenshots.length > 0) {
			await writeJson(path.join(screenshotDir, 'metadata.json'), {
				url: redactUrl(url),
				finalUrl,
				device,
				viewport: {
					...config.viewports[device],
					userAgent:
						config.viewports[device].userAgent ??
						(config.viewports[device].isMobile
							? mobileUserAgent(browser.version())
							: 'browser default')
				},
				browserVersion: browser.version(),
				capturedAt: new Date().toISOString(),
				animations: 'disabled for screenshots',
				readiness,
				files: screenshots
			})
		}

		const delivery = deliveryFindings(responses, baseOrigin)
		return {
			label: 'Lab measurement in Playwright Chromium without network or CPU throttling',
			url: redactUrl(url),
			finalUrl,
			redirected: finalUrl.split('#')[0] !== redactUrl(url).split('#')[0],
			status,
			startedAt,
			loadEventMs: loadMs,
			readiness,
			document: {
				contentEncoding: documentHeaders['content-encoding'] ?? null,
				cacheControl: documentHeaders['cache-control'] ?? null,
				xNextjsCache: documentHeaders['x-nextjs-cache'] ?? null,
				xNextjsPrerender: documentHeaders['x-nextjs-prerender'] ?? null
			},
			ttfbMs: probe.navigation ? Math.round(probe.navigation.ttfb) : null,
			probe,
			cdpMetrics,
			requests: { total: tracker.total, failed: failedRequests },
			console: {
				errors: consoleMessages.filter(
					message => message.type === 'error'
				),
				warnings: consoleMessages.filter(
					message => message.type === 'warning'
				)
			},
			unhandledExceptions: pageErrors,
			delivery,
			interactions,
			screenshots,
			network: network
				? {
						requestCount: network.requestCount,
						totalTransferBytes: network.totalTransferBytes,
						failed: network.failed.length,
						thirdPartyRequests: network.thirdParty.count,
						slowRequests: network.slow.length
					}
				: null,
			harFile: harPath ? 'network.har' : null
		}
	} finally {
		if (!contextClosed) {
			await context
				.close()
				.catch(error =>
					process.stderr.write(
						`context close failed: ${error.message}\n`
					)
				)
			release()
			if (harPath && existsSync(harPath)) {
				await rm(harPath, { force: true })
			}
		}
	}
}
