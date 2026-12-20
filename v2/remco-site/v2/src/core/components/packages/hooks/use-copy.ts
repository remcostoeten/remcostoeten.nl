'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const resetMs = 1400

/**
 * @name useCopy
 * @description Copies text to the clipboard and keeps a short status to show on the trigger, plus a count of successful copies to restart an animation with.
 * @example
 * const { status, copy } = useCopy("npm install motion");
 */
export function useCopy(text: string) {
    const [status, setStatus] = useState<'Copied' | 'Copy failed' | null>(null)
    const [count, setCount] = useState(0)
    const timerRef = useRef(0)

    useEffect(() => () => clearTimeout(timerRef.current), [])

    const copy = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(text)
            setStatus('Copied')
            setCount((current) => current + 1)
        } catch {
            setStatus('Copy failed')
        }
        clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => setStatus(null), resetMs)
    }, [text])

    return { status, count, copy }
}
