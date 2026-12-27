import { useEffect, useState } from 'react'

import { loadSeconds } from '../data/stand-words'

export function useLoadTimer(running: boolean) {
    const [elapsed, setElapsed] = useState(0)

    useEffect(() => {
        if (!running) return
        const start = performance.now()
        const timer = window.setInterval(() => {
            const seconds = (performance.now() - start) / 1000
            setElapsed(seconds)
            if (seconds >= loadSeconds) clearInterval(timer)
        }, 100)
        return () => {
            clearInterval(timer)
            setElapsed(0)
        }
    }, [running])

    return elapsed
}
