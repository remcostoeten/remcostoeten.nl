import { site } from '../src/core/configs/site-config'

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
 * @name localizeResponse
 * @description Points the sitemap, robots and RSS output at the domain the visitor used, since they are rendered once with the .nl origin. HTML is left alone, so canonical and og:url keep pointing at www.remcostoeten.nl on both domains.
 * @example return localizeResponse(request, await handler.fetch(request, env, context))
 */
export async function localizeResponse(request: Request, response: Response) {
    const url = new URL(request.url)
    const origin = originForHost(url.hostname)

    if (origin === nlOrigin || !response.ok || !TEXT_PATHS.has(url.pathname)) return response

    const body = (await response.text()).replaceAll(nlOrigin, origin)
    const headers = new Headers(response.headers)
    headers.delete('content-length')
    return new Response(body, { status: response.status, headers })
}
