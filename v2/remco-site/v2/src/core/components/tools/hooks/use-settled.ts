'use client'

import { useEffect, useState } from 'react'

/**
 * @name useSettled
 * @description Returns the value once it has stopped changing, so a live region reads the result instead of every keystroke.
 * @example const summary = useSettled(`${lines} lines`)
 */
export function useSettled(value: string, delay = 800) {
    const [settled, setSettled] = useState('')

    useEffect(() => {
        const timer = window.setTimeout(() => setSettled(value), delay)
        return () => window.clearTimeout(timer)
    }, [value, delay])

    return settled
}
