import type { createAnalytics } from '@spoar/sdk'

export type RecordingClient = Pick<ReturnType<typeof createAnalytics>, 'consent' | 'isOptedOut'>

const DECLINED_KEY = 'replay-declined'

/**
 * @name canAskToRecord
 * @description True while the visitor has not answered and recording could start: no opt-out, no
 * Do Not Track and no Global Privacy Control.
 * @example canAskToRecord(analytics)
 */
export function canAskToRecord(client: RecordingClient) {
    if (client.consent.status() !== 'unset' || client.isOptedOut()) return false
    if (navigator.doNotTrack === '1') return false
    if ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl === true) return false
    try {
        return localStorage.getItem(DECLINED_KEY) === null
    } catch {
        return false
    }
}

/**
 * @name declineRecording
 * @description Remembers a no without `consent.revoke()`, which would also stop visit statistics.
 * @example declineRecording()
 */
export function declineRecording() {
    try {
        localStorage.setItem(DECLINED_KEY, '1')
    } catch {
        return
    }
}
