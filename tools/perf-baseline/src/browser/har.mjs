import {
	REDACTED,
	isSensitiveHeader,
	isSensitiveParam,
	redactUrl
} from '../shared/redact.mjs'
import { round } from '../shared/stats.mjs'

const PLAYWRIGHT_FIELDS = {
	resourceType: '_resourceType',
	transferSize: '_transferSize',
	failureText: '_failureText'
}

function redactHeaders(headers) {
	return (headers ?? []).map(header =>
		isSensitiveHeader(header.name) ? { ...header, value: REDACTED } : header
	)
}

function redactCookies(cookies) {
	return (cookies ?? []).map(cookie => ({ ...cookie, value: REDACTED }))
}

function redactQuery(queryString) {
	return (queryString ?? []).map(param =>
		isSensitiveParam(param.name) ? { ...param, value: REDACTED } : param
	)
}

/**
 * @name redactHar
 * @description Returns a copy of a HAR log with sensitive headers, cookie
 * values, credential-bearing query parameters and request bodies redacted,
 * and response bodies removed.
 *
 * @example
 * await writeJson(harPath, redactHar(JSON.parse(raw)))
 */
export function redactHar(har) {
	const log = har.log ?? {}
	return {
		log: {
			...log,
			pages: (log.pages ?? []).map(page => ({
				...page,
				title: redactUrl(page.title)
			})),
			entries: (log.entries ?? []).map(entry => {
				const { content, ...response } = entry.response ?? {}
				return {
					...entry,
					request: {
						...entry.request,
						url: redactUrl(entry.request?.url),
						headers: redactHeaders(entry.request?.headers),
						cookies: redactCookies(entry.request?.cookies),
						queryString: redactQuery(entry.request?.queryString),
						...(entry.request?.postData
							? {
									postData: {
										mimeType:
											entry.request.postData.mimeType,
										text: REDACTED
									}
								}
							: {})
					},
					response: {
						...response,
						headers: redactHeaders(entry.response?.headers),
						cookies: redactCookies(entry.response?.cookies),
						redirectURL: redactUrl(
							entry.response?.redirectURL ?? ''
						),
						content: content
							? {
									size: content.size,
									mimeType: content.mimeType,
									compression: content.compression
								}
							: { size: -1, mimeType: '' }
					}
				}
			})
		}
	}
}

/**
 * @name inferResourceType
 * @description Infers a resource type for a HAR entry from Playwright's
 * _resourceType field or, failing that, from the response MIME type.
 *
 * @example
 * inferResourceType({ response: { content: { mimeType: 'text/css' } } }) === 'stylesheet'
 */
export function inferResourceType(entry) {
	if (
		typeof entry[PLAYWRIGHT_FIELDS.resourceType] === 'string' &&
		entry[PLAYWRIGHT_FIELDS.resourceType]
	)
		return entry[PLAYWRIGHT_FIELDS.resourceType]
	const mime = (entry.response?.content?.mimeType ?? '').toLowerCase()
	if (mime.includes('html')) return 'document'
	if (mime.includes('javascript') || mime.includes('ecmascript'))
		return 'script'
	if (mime.includes('css')) return 'stylesheet'
	if (mime.startsWith('image/')) return 'image'
	if (mime.startsWith('font/') || mime.includes('woff')) return 'font'
	if (mime.startsWith('video/') || mime.startsWith('audio/')) return 'media'
	if (mime.includes('json') || mime.includes('x-component')) return 'fetch'
	return 'other'
}

function transferSize(entry) {
	const response = entry.response ?? {}
	if (
		typeof response[PLAYWRIGHT_FIELDS.transferSize] === 'number' &&
		response[PLAYWRIGHT_FIELDS.transferSize] >= 0
	)
		return response[PLAYWRIGHT_FIELDS.transferSize]
	const body =
		typeof response.bodySize === 'number' && response.bodySize >= 0
			? response.bodySize
			: null
	const headers =
		typeof response.headersSize === 'number' && response.headersSize >= 0
			? response.headersSize
			: 0
	return body === null ? null : body + headers
}

function hostOf(url) {
	try {
		return new URL(url).hostname
	} catch {
		return null
	}
}

function isLoopback(host) {
	return (
		host === 'localhost' ||
		host === '127.0.0.1' ||
		host === '[::1]' ||
		host === '::1'
	)
}

/**
 * @name isThirdParty
 * @description True when a request host differs from the base URL host.
 * Loopback names count as the same host.
 *
 * @example
 * isThirdParty('https://cdn.other.com/a.js', 'http://localhost:3000') === true
 */
export function isThirdParty(url, baseUrl) {
	const host = hostOf(url)
	const baseHost = hostOf(baseUrl)
	if (!host || !baseHost) return false
	if (host === baseHost) return false
	if (isLoopback(host) && isLoopback(baseHost)) return false
	return true
}

/**
 * @name summarizeHar
 * @description Summarizes a HAR log: request count, transfer bytes per
 * resource type, failed requests, third-party hosts, API response times and
 * requests slower than the threshold.
 *
 * @example
 * const summary = summarizeHar(har, { baseUrl: 'http://localhost:3000', slowRequestMs: 1000 })
 * summary.failed.length
 */
export function summarizeHar(har, { baseUrl, slowRequestMs }) {
	const entries = har.log?.entries ?? []
	const byResourceType = {}
	const thirdPartyHosts = new Map()
	const failed = []
	const api = []
	const slow = []
	const requests = []
	let totalTransferBytes = 0
	let transferKnown = 0
	let rscRequests = 0

	for (const entry of entries) {
		const url = entry.request?.url ?? ''
		const method = entry.request?.method ?? 'GET'
		const status = entry.response?.status ?? 0
		const resourceType = inferResourceType(entry)
		const durationMs =
			typeof entry.time === 'number' && entry.time >= 0
				? round(entry.time, 1)
				: null
		const bytes = transferSize(entry)
		const thirdParty = isThirdParty(url, baseUrl)
		const failureText =
			entry.response?.[PLAYWRIGHT_FIELDS.failureText] ?? null

		const bucket = (byResourceType[resourceType] ??= {
			count: 0,
			transferBytes: 0
		})
		bucket.count += 1
		if (bytes !== null) {
			bucket.transferBytes += bytes
			totalTransferBytes += bytes
			transferKnown += 1
		}

		if (thirdParty) {
			const host = hostOf(url)
			const entryForHost = thirdPartyHosts.get(host) ?? {
				host,
				count: 0,
				transferBytes: 0
			}
			entryForHost.count += 1
			entryForHost.transferBytes += bytes ?? 0
			thirdPartyHosts.set(host, entryForHost)
		}

		const record = {
			url,
			method,
			status,
			resourceType,
			durationMs,
			transferBytes: bytes,
			thirdParty
		}
		requests.push(record)

		if (status === 0 || status >= 400 || failureText) {
			failed.push({ ...record, failure: failureText })
		}

		let pathname = ''
		try {
			pathname = new URL(url).pathname
		} catch {
			pathname = ''
		}
		const mime = (entry.response?.content?.mimeType ?? '').toLowerCase()
		const isRsc = url.includes('_rsc=') || mime.includes('text/x-component')
		if (isRsc) rscRequests += 1
		const isApi =
			!thirdParty &&
			!isRsc &&
			(pathname.startsWith('/api/') || mime.includes('json'))
		if (isApi) api.push({ url, method, status, durationMs })

		if (durationMs !== null && durationMs >= slowRequestMs)
			slow.push(record)
	}

	const hosts = [...thirdPartyHosts.values()].sort(
		(left, right) => right.transferBytes - left.transferBytes
	)

	return {
		requestCount: entries.length,
		totalTransferBytes,
		transferSizeKnownFor: transferKnown,
		byResourceType,
		failed,
		rscRequests,
		thirdParty: {
			count: hosts.reduce((sum, host) => sum + host.count, 0),
			transferBytes: hosts.reduce(
				(sum, host) => sum + host.transferBytes,
				0
			),
			hosts
		},
		api: api.sort(
			(left, right) => (right.durationMs ?? 0) - (left.durationMs ?? 0)
		),
		slowRequestMs,
		slow: slow.sort(
			(left, right) => (right.durationMs ?? 0) - (left.durationMs ?? 0)
		),
		requests
	}
}
