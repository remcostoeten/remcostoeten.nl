'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'

import type { NowPlaying } from '@/types/semantics'

export type LivePlayback = NowPlaying & {
    receivedAt: number
}

const pollMs = 20_000
const endedRetryMs = 4000
const trackEndMarginMs = 1500

async function loadNowPlaying(): Promise<NowPlaying | null> {
    const response = await fetch('/api/now-playing', { cache: 'no-store' })
    return response.ok ? response.json() : null
}

function subscribeVisibility(onChange: () => void) {
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
}

function usePageVisible() {
    return useSyncExternalStore(
        subscribeVisibility,
        () => !document.hidden,
        () => true
    )
}

function stillPlaying(live: LivePlayback | null) {
    if (!live) return null
    return live.progressMs + performance.now() - live.receivedAt < live.durationMs ? live : null
}

/**
 * @name useNowPlaying
 * @description Polls the track playing on Spotify while active and the tab is visible, right after the current track should end, and again shortly after a track ends. Returns null when nothing plays. While inactive the last track is kept until it would have ended.
 * @example
 * const live = useNowPlaying(visible);
 */
export function useNowPlaying(active: boolean) {
    const [live, setLive] = useState<LivePlayback | null>(null)
    const pageVisible = usePageVisible()
    const running = active && pageVisible

    useEffect(() => {
        if (!running) return
        let timer: ReturnType<typeof setTimeout> | undefined
        let cancelled = false
        let playing = false

        async function poll() {
            const now = await loadNowPlaying().catch(() => null)
            if (cancelled) return
            setLive(now && { ...now, receivedAt: performance.now() })
            const ended = playing && !now
            playing = Boolean(now)
            const next = now
                ? Math.min(pollMs, now.durationMs - now.progressMs + trackEndMarginMs)
                : ended
                  ? endedRetryMs
                  : pollMs
            timer = setTimeout(poll, next)
        }

        setLive(stillPlaying)
        void poll()
        return () => {
            cancelled = true
            clearTimeout(timer)
        }
    }, [running])

    return live
}
