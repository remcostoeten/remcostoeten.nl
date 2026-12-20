'use client'

import { startTransition, useEffect, useRef, useState } from 'react'

const hoverMs = 80

/**
 * @name useWarmTile
 * @description Picks the tile that is about to be opened, so its row can render out of sight and a click only has to reveal it. Waits a moment on hover and focus, and not at all on press.
 * @example
 * const { warmId, warm, cancel, cool } = useWarmTile();
 */
export function useWarmTile() {
    const [warmId, setWarmId] = useState<string | null>(null)
    const timerRef = useRef(0)

    useEffect(() => () => clearTimeout(timerRef.current), [])

    function warm(id: string, pressed: boolean) {
        clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(
            () => startTransition(() => setWarmId(id)),
            pressed ? 0 : hoverMs
        )
    }

    function cool(id: string) {
        setWarmId((current) => (current === id ? null : current))
    }

    return { warmId, warm, cancel: () => clearTimeout(timerRef.current), cool }
}
