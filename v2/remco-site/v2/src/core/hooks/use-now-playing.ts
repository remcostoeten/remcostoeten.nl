'use client'

import { useEffect, useState } from 'react'

import type { NowPlaying } from '@/types/semantics'

export type LivePlayback = NowPlaying & {
    receivedAt: number
}

const pollMs = 20_000
const trackEndMarginMs = 1500

async function loadNowPlaying(): Promise<NowPlaying | null> {
    const response = await fetch('/api/now-playing', { cache: 'no-store' })
    return response.ok ? response.json() : null
}

/**
 * @name useNowPlaying
 * @description Polls the track playing on Spotify while active, and right after the current track should end. Returns null when nothing plays.
 * @example
 * const live = useNowPlaying(visible);
 */
export function useNowPlaying(active: boolean) {
    const [live, setLive] = useState<LivePlayback | null>(null)

    useEffect(() => {
        if (!active) return
        let timer: ReturnType<typeof setTimeout> | undefined
        let cancelled = false

        async function poll() {
            const now = await loadNowPlaying().catch(() => null)
            if (cancelled) return
            setLive(now && { ...now, receivedAt: performance.now() })
            const left = now ? now.durationMs - now.progressMs + trackEndMarginMs : pollMs
            timer = setTimeout(poll, Math.min(pollMs, left))
        }

        void poll()
        return () => {
            cancelled = true
            clearTimeout(timer)
        }
    }, [active])

    return live
}
