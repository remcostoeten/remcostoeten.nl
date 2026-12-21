'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import Chart from './chart'
import Postcard from './postcard'
import Rail from './rail'
import type { Props as StageProps } from './shared'
import Signoff from './signoff'

import '@/core/components/footer/styles/footer.css'
import '../_harness/picker.css'

const layouts = [
    { name: 'Rail', caption: 'Astra 6.3 low', View: Rail },
    { name: 'Postcard', caption: 'Astra 6.3 medium', View: Postcard },
    { name: 'Chart', caption: 'Astra 6.3 high', View: Chart },
    { name: 'Signoff', caption: 'GPT-6 Luna xhigh', View: Signoff }
]

const scenes = [
    { name: 'De Reus', caption: 'Vuurtorenweg', scene: 'beacon' },
    { name: 'Gemaal', caption: 'Ir. D.F. Woudagemaal', scene: 'gemaal' },
    { name: 'Sluis', caption: 'Lemstersluis', scene: 'sluis' },
    { name: 'Original', caption: 'Lemmer', scene: undefined }
] as const

type Props = StageProps & {
    scenery: boolean
    children: React.ReactNode
    requested: number
}

export function FooterPicker({ scenery, children, requested, weather, summary }: Props) {
    const variants = scenery ? scenes : layouts
    const [current, setCurrent] = useState(
        Number.isInteger(requested) && requested >= 1 && requested <= variants.length
            ? requested - 1
            : 0
    )
    const [run, setRun] = useState(0)
    const [ready, setReady] = useState(false)
    const stage = useRef<HTMLDivElement>(null)
    const picker = useRef<HTMLElement>(null)
    const highlight = useRef<HTMLSpanElement>(null)
    const { caption } = variants[current]
    const View = scenery ? Rail : layouts[current].View

    function pick(index: number) {
        setCurrent(index)
        setRun((value) => value + 1)
        const url = new URL(location.href)
        url.searchParams.set(scenery ? 'scene' : 'v', String(index + 1))
        history.replaceState(null, '', url)
    }

    useLayoutEffect(() => {
        stage.current?.scrollIntoView({ block: 'end', behavior: 'instant' })
        function move() {
            const active = picker.current?.querySelector<HTMLElement>('[data-active]')
            if (!active || !highlight.current) return
            highlight.current.style.width = `${active.offsetWidth}px`
            highlight.current.style.transform = `translateX(${active.offsetLeft}px)`
        }
        move()
        const observer = new ResizeObserver(move)
        if (picker.current) observer.observe(picker.current)
        return () => observer.disconnect()
    }, [current, run])

    useEffect(() => {
        let frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => setReady(true))
        })
        return () => cancelAnimationFrame(frame)
    }, [])

    useEffect(() => {
        function onKey(event: KeyboardEvent) {
            if (event.defaultPrevented) return
            const target = event.target
            if (
                target instanceof HTMLElement &&
                (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)
            )
                return
            if (event.metaKey || event.ctrlKey || event.altKey) return
            const number = Number.parseInt(event.key, 10)
            if (number >= 1 && number <= variants.length) pick(number - 1)
            else if (event.key === 'ArrowRight') pick((current + 1) % variants.length)
            else if (event.key === 'ArrowLeft')
                pick((current - 1 + variants.length) % variants.length)
            else if (event.key === 'r' || event.key === 'R') setRun((value) => value + 1)
        }
        addEventListener('keydown', onKey)
        return () => removeEventListener('keydown', onKey)
    }, [current])

    return (
        <>
            <div ref={stage} className='flex min-h-dvh flex-col justify-end pt-24'>
                {children}
                <h1
                    aria-live='polite'
                    className='pointer-events-none fixed top-17 left-1/2 z-10 -translate-x-1/2 rounded-full bg-(--color-page-bg) px-2 py-1 text-center font-mono text-xs text-muted-foreground'
                >
                    {caption}
                </h1>
                <View
                    scene={scenery ? scenes[current].scene : undefined}
                    key={`${current}-${run}`}
                    summary={summary}
                    weather={weather}
                />
            </div>
            <nav
                aria-label='Prototype variants'
                className='proto-picker'
                data-position='top'
                data-ready={ready ? '' : undefined}
                ref={picker}
            >
                <span aria-hidden='true' className='proto-picker-highlight' ref={highlight} />
                {variants.map(({ name }, index) => (
                    <button
                        aria-current={index === current ? 'true' : undefined}
                        className='proto-picker-item'
                        data-active={index === current ? '' : undefined}
                        key={name}
                        onClick={() => pick(index)}
                        type='button'
                    >
                        {name}
                    </button>
                ))}
                <span aria-hidden='true' className='proto-picker-divider' />
                <button
                    aria-label='Replay animation (R)'
                    className='proto-picker-item proto-picker-replay'
                    onClick={() => setRun((value) => value + 1)}
                    type='button'
                >
                    ↻
                </button>
            </nav>
        </>
    )
}
