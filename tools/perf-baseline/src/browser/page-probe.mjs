/**
 * @name installProbe
 * @description Runs in the page before any application script and buffers
 * long tasks, layout shifts, LCP candidates and Event Timing entries on
 * window.perfBaselineProbe.
 *
 * @example
 * await context.addInitScript(installProbe)
 */
export function installProbe() {
	const store = {
		longTasks: [],
		layoutShifts: [],
		lcp: null,
		events: [],
		unsupported: []
	}
	Object.defineProperty(window, 'perfBaselineProbe', {
		value: store,
		enumerable: false
	})
	function observe(type, onEntry, options) {
		try {
			const observer = new PerformanceObserver(list => {
				for (const entry of list.getEntries()) onEntry(entry)
			})
			observer.observe({ type, buffered: true, ...options })
		} catch (error) {
			store.unsupported.push(`${type}: ${error.message}`)
		}
	}
	observe('longtask', entry => {
		store.longTasks.push({
			start: entry.startTime,
			duration: entry.duration
		})
	})
	observe('layout-shift', entry => {
		store.layoutShifts.push({
			start: entry.startTime,
			value: entry.value,
			hadRecentInput: entry.hadRecentInput
		})
	})
	observe('largest-contentful-paint', entry => {
		store.lcp = {
			start: entry.startTime,
			size: entry.size,
			element: entry.element ? entry.element.tagName.toLowerCase() : null,
			url: entry.url || null
		}
	})
	observe(
		'event',
		entry => {
			if (!entry.interactionId) return
			store.events.push({
				interactionId: entry.interactionId,
				name: entry.name,
				duration: entry.duration,
				start: entry.startTime,
				inputDelay: entry.processingStart - entry.startTime,
				processing: entry.processingEnd - entry.processingStart
			})
		},
		{ durationThreshold: 16 }
	)
}

/**
 * @name collectProbe
 * @description Runs in the page after readiness and returns navigation
 * timing, DOM size, long tasks, CLS (largest session window), LCP, resource
 * timing per initiator type, JS heap where Chrome exposes it and image
 * findings.
 *
 * @example
 * const probe = await page.evaluate(collectProbe)
 */
export function collectProbe() {
	const store = window.perfBaselineProbe ?? {
		longTasks: [],
		layoutShifts: [],
		lcp: null,
		events: [],
		unsupported: ['probe missing']
	}
	const navigation = performance.getEntriesByType('navigation')[0]
	const resources = performance.getEntriesByType('resource')

	const byInitiator = {}
	for (const entry of resources) {
		const bucket = (byInitiator[entry.initiatorType] ??= {
			count: 0,
			transferSize: 0,
			encodedBodySize: 0,
			decodedBodySize: 0
		})
		bucket.count += 1
		bucket.transferSize += entry.transferSize
		bucket.encodedBodySize += entry.encodedBodySize
		bucket.decodedBodySize += entry.decodedBodySize
	}
	const slowestResources = [...resources]
		.sort((left, right) => right.duration - left.duration)
		.slice(0, 10)
		.map(entry => ({
			name: entry.name,
			initiatorType: entry.initiatorType,
			duration: Math.round(entry.duration),
			transferSize: entry.transferSize
		}))

	const shifts = store.layoutShifts
		.filter(shift => !shift.hadRecentInput)
		.sort((left, right) => left.start - right.start)
	let cls = 0
	let sessionValue = 0
	let sessionStart = 0
	let previous = 0
	for (const shift of shifts) {
		if (
			sessionValue > 0 &&
			(shift.start - previous > 1000 || shift.start - sessionStart > 5000)
		) {
			sessionValue = 0
		}
		if (sessionValue === 0) sessionStart = shift.start
		sessionValue += shift.value
		previous = shift.start
		cls = Math.max(cls, sessionValue)
	}

	const longTaskTotal = store.longTasks.reduce(
		(sum, task) => sum + task.duration,
		0
	)
	const blockingTotal = store.longTasks.reduce(
		(sum, task) => sum + Math.max(0, task.duration - 50),
		0
	)

	const viewportHeight = window.innerHeight
	const dpr = window.devicePixelRatio || 1
	const images = Array.from(document.images).map(image => {
		const rect = image.getBoundingClientRect()
		const renderedWidth = Math.round(rect.width)
		const aboveFold = rect.top < viewportHeight && rect.bottom > 0
		const findings = []
		const source = image.currentSrc || image.src
		const isVector =
			/\.svg(\?|#|$)/i.test(source) || source.startsWith('data:image/svg')
		if (
			!isVector &&
			image.complete &&
			image.naturalWidth > 0 &&
			renderedWidth > 0 &&
			image.naturalWidth > renderedWidth * dpr * 1.5
		) {
			findings.push('oversized')
		}
		if (
			!image.getAttribute('width') &&
			!image.getAttribute('height') &&
			!image.style.width &&
			!image.style.aspectRatio
		) {
			findings.push('no-explicit-dimensions')
		}
		if (aboveFold && image.loading === 'lazy')
			findings.push('lazy-loaded-above-fold')
		return {
			src: image.currentSrc || image.src,
			naturalWidth: image.naturalWidth,
			renderedWidth,
			loading: image.loading || 'eager',
			nextImage: (image.currentSrc || image.src).includes('/_next/image'),
			aboveFold,
			findings
		}
	})

	const memory = performance.memory
		? {
				usedJSHeapSize: performance.memory.usedJSHeapSize,
				totalJSHeapSize: performance.memory.totalJSHeapSize
			}
		: null

	return {
		navigation: navigation
			? {
					ttfb: navigation.responseStart,
					requestStart: navigation.requestStart,
					responseEnd: navigation.responseEnd,
					domInteractive: navigation.domInteractive,
					domContentLoaded: navigation.domContentLoadedEventEnd,
					load: navigation.loadEventEnd,
					transferSize: navigation.transferSize,
					encodedBodySize: navigation.encodedBodySize,
					decodedBodySize: navigation.decodedBodySize,
					protocol: navigation.nextHopProtocol,
					type: navigation.type
				}
			: null,
		domNodes: document.getElementsByTagName('*').length,
		longTasks: {
			count: store.longTasks.length,
			totalMs: Math.round(longTaskTotal),
			blockingMs: Math.round(blockingTotal),
			longestMs: Math.round(
				Math.max(0, ...store.longTasks.map(task => task.duration))
			)
		},
		layoutShifts: {
			cls: Math.round(cls * 10000) / 10000,
			count: shifts.length
		},
		lcp: store.lcp,
		resources: {
			count: resources.length,
			byInitiator,
			slowest: slowestResources
		},
		memory,
		images: {
			count: images.length,
			withFindings: images.filter(image => image.findings.length > 0)
		},
		unsupported: store.unsupported
	}
}

/**
 * @name collectInteractions
 * @description Runs in the page and groups Event Timing entries by
 * interactionId, returning the latency of each interaction.
 *
 * @example
 * const interactions = await page.evaluate(collectInteractions)
 */
export function collectInteractions() {
	const store = window.perfBaselineProbe
	const grouped = new Map()
	for (const event of store?.events ?? []) {
		const current = grouped.get(event.interactionId)
		if (!current || event.duration > current.duration)
			grouped.set(event.interactionId, event)
	}
	return [...grouped.values()].map(event => ({
		name: event.name,
		durationMs: Math.round(event.duration),
		inputDelayMs: Math.round(event.inputDelay),
		processingMs: Math.round(event.processing)
	}))
}
