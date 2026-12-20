import type appRouterEntry from 'vinext/server/app-router-entry'
import handler from 'vinext/server/fetch-handler'

import { localizeResponse } from './localize'

export * from 'vinext/server/fetch-handler'

type Fetch = (typeof appRouterEntry)['fetch']
type Env = Parameters<Fetch>[1]
type Context = Parameters<Fetch>[2]

export default {
    ...handler,
    async fetch(request: Request, env: Env, context: Context) {
        const response: Response = await handler.fetch(request, env, context)
        return localizeResponse(request, response)
    }
}
