export const REDACTED = '[REDACTED]'

const SENSITIVE_HEADERS = new Set([
	'authorization',
	'proxy-authorization',
	'cookie',
	'set-cookie',
	'x-api-key',
	'x-auth-token',
	'x-csrf-token',
	'x-xsrf-token',
	'x-amz-security-token',
	'x-vercel-protection-bypass',
	'x-middleware-subrequest'
])

// Matches header names that carry a credential in their name, such as x-session-id or x-github-token.
const SENSITIVE_HEADER_PATTERN =
	/(token|secret|session|auth|password|api-?key|signature)/i

// Matches query parameter names that commonly carry credentials, such as access_token, apiKey or code.
const SENSITIVE_PARAM_PATTERN =
	/^(.*token.*|.*secret.*|.*password.*|.*passwd.*|api[-_]?key|key|code|state|session.*|sig|signature|auth.*|jwt|ticket|credential.*)$/i

/**
 * @name isSensitiveHeader
 * @description True when a header name can carry credentials, cookies or
 * session identifiers.
 *
 * @example
 * isSensitiveHeader('Cookie') === true
 * isSensitiveHeader('content-type') === false
 */
export function isSensitiveHeader(name) {
	const lower = String(name).toLowerCase()
	return SENSITIVE_HEADERS.has(lower) || SENSITIVE_HEADER_PATTERN.test(lower)
}

/**
 * @name isSensitiveParam
 * @description True when a query parameter name commonly carries a secret.
 *
 * @example
 * isSensitiveParam('access_token') === true
 */
export function isSensitiveParam(name) {
	return SENSITIVE_PARAM_PATTERN.test(String(name))
}

/**
 * @name redactUrl
 * @description Replaces user info and sensitive query parameter values in a
 * URL. Strings that are not absolute URLs are returned unchanged.
 *
 * @example
 * redactUrl('https://a.dev/cb?code=123&x=1') === 'https://a.dev/cb?code=%5BREDACTED%5D&x=1'
 */
export function redactUrl(value) {
	if (typeof value !== 'string' || !/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
		return value
	}
	let url
	try {
		url = new URL(value)
	} catch {
		return value
	}
	let changed = false
	if (url.username || url.password) {
		url.username = ''
		url.password = ''
		changed = true
	}
	for (const name of [...url.searchParams.keys()]) {
		if (isSensitiveParam(name)) {
			url.searchParams.set(name, REDACTED)
			changed = true
		}
	}
	return changed ? url.toString() : value
}

// Matches absolute http(s) URLs embedded in free text, such as console messages.
const EMBEDDED_URL_PATTERN = /https?:\/\/[^\s"'<>)]+/g

/**
 * @name redactText
 * @description Redacts every absolute URL found inside a free-text string.
 *
 * @example
 * redactText('GET https://a.dev/?token=x failed') === 'GET https://a.dev/?token=%5BREDACTED%5D failed'
 */
export function redactText(value) {
	if (typeof value !== 'string') return value
	return value.replace(EMBEDDED_URL_PATTERN, match => redactUrl(match))
}

/**
 * @name redactDeep
 * @description Returns a copy of a JSON-like value with sensitive headers,
 * credential-bearing URL parameters and embedded URLs redacted.
 *
 * @example
 * redactDeep({ headers: { Cookie: 'a=b' } }) === { headers: { Cookie: '[REDACTED]' } }
 */
export function redactDeep(value) {
	if (Array.isArray(value)) return value.map(item => redactDeep(item))
	if (value && typeof value === 'object') {
		const output = {}
		for (const [key, item] of Object.entries(value)) {
			if (
				SENSITIVE_HEADERS.has(key.toLowerCase()) &&
				typeof item === 'string'
			) {
				output[key] = REDACTED
			} else {
				output[key] = redactDeep(item)
			}
		}
		return output
	}
	if (typeof value === 'string' && value.includes('://'))
		return redactText(value)
	return value
}
