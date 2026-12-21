import { useState } from 'react'

export function useVariant(count: number, requested: number, fallback = 0) {
    const [current, setCurrent] = useState(
        requested >= 1 && requested <= count ? requested - 1 : fallback
    )
    const [run, setRun] = useState(0)

    function pick(index: number) {
        setCurrent(index)
        const url = new URL(location.href)
        url.searchParams.set('v', String(index + 1))
        history.replaceState(null, '', url)
    }

    function replay() {
        setRun((value) => value + 1)
    }

    return { current, run, pick, replay }
}
