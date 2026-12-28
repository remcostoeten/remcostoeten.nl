'use client'

import { Fragment, useEffect, useRef, useState } from 'react'

import type { LemmerWeather } from '@/types/semantics'

type Props = {
    linocut?: boolean
    children: React.ReactNode
    summary: string | null
    weather: LemmerWeather | null
}

const CLOCK_SLOTS = [
    { key: 'h1', digits: [0, 1, 2, 0] },
    { key: 'h2', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0] },
    { key: 'm1', digits: [0, 1, 2, 3, 4, 5, 0] },
    { key: 'm2', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0] },
    { key: 's1', digits: [0, 1, 2, 3, 4, 5, 0] },
    { key: 's2', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0] }
] as const

export function FooterStage({ linocut = false, children, summary, weather }: Props) {
    // The worker's OffscreenCanvas stays black in Brave, so the scene starts on the main thread.
    const [local, setLocal] = useState(true)
    const spaceRef = useRef<HTMLElement>(null)
    const footRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const innerRef = useRef<HTMLDivElement>(null)
    const clockRef = useRef<HTMLTimeElement>(null)
    const readoutRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        const space = spaceRef.current
        const foot = footRef.current
        const canvas = canvasRef.current
        const inner = innerRef.current
        const clock = clockRef.current
        const readout = readoutRef.current
        if (!space || !foot || !canvas || !inner || !clock || !readout) return

        let destroy: (() => void) | null = null
        let cancelled = false

        const near = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return
                near.disconnect()
                import('../scene/lemmer-host')
                    .then(async ({ mountLemmerScene }) => {
                        const renderer = linocut
                            ? await import('../scene/linocut')
                            : local
                              ? await import('../scene/lemmer-scene')
                              : null
                        if (cancelled) return
                        destroy = mountLemmerScene({
                            renderer,
                            onFailure: () => setLocal(true),
                            space,
                            foot,
                            canvas,
                            inner,
                            clock,
                            readout,
                            weather
                        })
                    })
                    .catch(() => setLocal(true))
            },
            { rootMargin: '600px 0px' }
        )
        near.observe(space)

        return () => {
            cancelled = true
            near.disconnect()
            destroy?.()
        }
    }, [local, weather, linocut])

    return (
        <footer
            aria-label='Footer'
            className='lm-space'
            data-linocut={linocut ? '' : undefined}
            ref={spaceRef}
        >
            <div
                className='lm-foot'
                onFocus={(event) => {
                    if (event.target.matches(':focus-visible'))
                        spaceRef.current?.scrollIntoView({ block: 'end' })
                }}
                ref={footRef}
            >
                <canvas
                    aria-label={
                        linocut
                            ? 'Lemmer by moonlight, with a skûtsje and the lighthouse on the IJsselmeer'
                            : 'Lemmer at night: the Woudagemaal steam pumping station on the IJsselmeer, skûtsjes racing under the moon, the Frisian flag on the pier and a white drawbridge in town, in the weather Lemmer has right now'
                    }
                    key={local ? 'local' : 'worker'}
                    ref={canvasRef}
                    role='img'
                />
                <div className='lm-fade' />
                <div className='lm-in' ref={innerRef}>
                    <div className='lm-bot'>
                        {children}
                        <span className='lm-now'>
                            <button
                                className='lm-wx'
                                ref={readoutRef}
                                title='Live weather in Lemmer. Click to preview weather, double-click to return to live.'
                                type='button'
                            >
                                <span className='sr-only'>Preview weather: </span>
                                <span data-weather-label>{summary ?? 'Calm'}</span>
                            </button>
                            <span aria-live='polite' className='sr-only' data-weather-status />
                            <span className='lm-loc'>
                                <span>Lemmer ·{'\u00A0'}</span>
                                <time className='lm-clock' dateTime='00:00:00' ref={clockRef}>
                                    <span className='sr-only' data-clock-text>
                                        00:00:00
                                    </span>
                                    {CLOCK_SLOTS.map((slot, index) => (
                                        <Fragment key={slot.key}>
                                            {index === 2 || index === 4 ? (
                                                <span aria-hidden='true' className='lm-sep'>
                                                    :
                                                </span>
                                            ) : null}
                                            <span aria-hidden='true' className='lm-digit'>
                                                <span
                                                    className='lm-reel'
                                                    data-max={slot.digits.length - 2}
                                                >
                                                    {slot.digits.map((digit, row) => (
                                                        <span
                                                            key={
                                                                row === slot.digits.length - 1
                                                                    ? 'wrap'
                                                                    : String(digit)
                                                            }
                                                        >
                                                            {digit}
                                                        </span>
                                                    ))}
                                                </span>
                                            </span>
                                        </Fragment>
                                    ))}
                                </time>
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    )
}
