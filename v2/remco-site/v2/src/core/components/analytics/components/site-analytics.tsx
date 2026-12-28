'use client'

import { Analytics } from '@spoar/sdk/next'
import { AnalyticsProvider } from '@spoar/sdk/react'

import { analytics } from '../utils/client'
import { RecordingPrompt } from './recording-prompt'

export function SiteAnalytics() {
    if (!analytics) return null
    return (
        <AnalyticsProvider client={analytics}>
            <Analytics />
            <RecordingPrompt client={analytics} />
        </AnalyticsProvider>
    )
}
