import type appRouterEntry from 'vinext/server/app-router-entry'
import handler from 'vinext/server/fetch-handler'

import { site } from '../src/core/configs/site-config'

export * from 'vinext/server/fetch-handler'

type Fetch = (typeof appRouterEntry)['fetch']
type Env = Parameters<Fetch>[1]
type Context = Parameters<Fetch>[2]

// Matches the apex and www hosts of both domains, never a subdomain such as analytics.
const OWN_HOST = /^(www\.)?remcostoeten\.(nl|com)$/

function canonicalRedirect(request: Request) {
    const url = new URL(request.url)
    if (!OWN_HOST.test(url.hostname) || url.origin === site.url) return
    url.protocol = 'https:'
    url.hostname = new URL(site.url).hostname
    url.port = ''
    return Response.redirect(url, 301)
}

export default {
    ...handler,
    fetch(request: Request, env: Env, context: Context) {
        return canonicalRedirect(request) ?? handler.fetch(request, env, context)
    }
}
