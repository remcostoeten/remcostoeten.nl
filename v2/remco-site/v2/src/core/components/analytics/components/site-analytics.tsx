'use client'

import { createAnalytics } from '@spoar/sdk'
import { Analytics } from '@spoar/sdk/next'
import { botSignals, errors, ignoreSelf, outboundLinks, speedInsights } from '@spoar/sdk/plugins'
import { AnalyticsProvider } from '@spoar/sdk/react'

const client =
    process.env.NODE_ENV === 'production'
        ? createAnalytics({
              project: 'remcostoeten.nl',
              key: 'pk_live_4573281993e581ed',
              endpoint: '/_ra',
              pageviews: false,
              plugins: [botSignals(), ignoreSelf(), errors(), outboundLinks(), speedInsights()]
          })
        : null

export function SiteAnalytics() {
    if (!client) return null
    return (
        <AnalyticsProvider client={client}>
            <Analytics />
        </AnalyticsProvider>
    )
}
