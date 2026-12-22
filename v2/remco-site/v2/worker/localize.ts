import { site } from '../src/core/configs/site-config'

type RewriterElement = {
    getAttribute(name: string): string | null
    setAttribute(name: string, value: string): void
}

declare class HTMLRewriter {
    on(selector: string, handlers: { element(element: RewriterElement): void }): HTMLRewriter
    transform(response: Response): Response
}

const nlOrigin = site.url
const comOrigin = 'https://www.remcostoeten.com'
const TEXT_PATHS = new Set(['/sitemap.xml', '/robots.txt', '/rss'])

/**
 * @name originForHost
 * @description Returns the public origin for the domain a request came in on, so .com requests stay on .com and everything else stays on .nl.
 * @example const origin = originForHost(new URL(request.url).hostname);
 */
export function originForHost(hostname: string) {
    return hostname.endsWith('remcostoeten.com') ? comOrigin : nlOrigin
}

/**
 * @name swapOrigin
 * @description Replaces the .nl origin at the start of a value with the target origin.
 * @example swapOrigin("https://www.remcostoeten.nl/about", "https://www.remcostoeten.com")
 */
export function swapOrigin(value: string, origin: string) {
    return value.startsWith(nlOrigin) ? origin + value.slice(nlOrigin.length) : value
}

function rewriteAttribute(attribute: string, origin: string) {
    return {
        element(element: RewriterElement) {
            const value = element.getAttribute(attribute)
            if (value) element.setAttribute(attribute, swapOrigin(value, origin))
        }
    }
}

/**
 * @name localizeResponse
 * @description Points the canonical link, hreflang links, og:url, sitemap, robots and RSS output at the domain the visitor used, since pages are rendered once with the .nl origin.
 * @example return localizeResponse(request, await handler.fetch(request, env, context))
 */
export async function localizeResponse(request: Request, response: Response) {
    const url = new URL(request.url)
    const origin = originForHost(url.hostname)

    if (origin === nlOrigin || !response.ok) return response

    const type = response.headers.get('content-type') ?? ''

    if (type.includes('text/html')) {
        return new HTMLRewriter()
            .on('link[rel="canonical"]', rewriteAttribute('href', origin))
            .on('link[rel="alternate"][hreflang]', rewriteAttribute('href', origin))
            .on('meta[property="og:url"]', rewriteAttribute('content', origin))
            .transform(response)
    }

    if (TEXT_PATHS.has(url.pathname)) {
        const body = (await response.text()).replaceAll(nlOrigin, origin)
        const headers = new Headers(response.headers)
        headers.delete('content-length')
        return new Response(body, { status: response.status, headers })
    }

    return response
}
