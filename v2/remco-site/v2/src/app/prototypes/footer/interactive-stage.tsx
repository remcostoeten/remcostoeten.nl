'use client'

import { Fragment, useEffect, useRef, useState } from 'react'

import { mountLemmerScene } from '@/core/components/footer/scene/lemmer-host'

import { createLandscape, landmarks, type Landscape, type Switches } from './lemmer-scenes'
import type { Props as StageProps } from './shared'

type Props = StageProps & { children: React.ReactNode; scene: Landscape }

const labels = {
    panorama:
        'Lemmer at night with the Woudagemaal, De Reus, the Lemstersluis and a passing skûtsje',
    beacon: 'De Reus van Lemmer above the masts along the Vuurtorenweg',
    gemaal: 'The Woudagemaal and its brick chimney across the water at dusk',
    sluis: 'The twin lock houses at the Lemstersluis with a Frisian flag'
}

const actions = {
    beacon: ['Light the beacon', 'Dim the beacon'],
    gemaal: ['Start the pumps', 'Stop the pumps'],
    sluis: ['Open the lock', 'Close the lock']
}

const CLOCK_SLOTS = [
    { key: 'h1', digits: [0, 1, 2, 0] },
    { key: 'h2', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0] },
    { key: 'm1', digits: [0, 1, 2, 3, 4, 5, 0] },
    { key: 'm2', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0] },
    { key: 's1', digits: [0, 1, 2, 3, 4, 5, 0] },
    { key: 's2', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0] }
] as const

export function LandscapeStage({ scene, children, summary, weather }: Props) {
    const [active, setActive] = useState<Switches>({ gemaal: false, beacon: false, sluis: false })
    const combined = scene === 'panorama'
    const controls = scene === 'panorama' ? landmarks : [scene]
    const landscape = useRef<ReturnType<typeof createLandscape> | null>(null)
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

        return mountLemmerScene({
            renderer: {
                createLemmerScene: (options) => {
                    const view = createLandscape(scene, options)
                    landscape.current = view
                    return view
                }
            },
            onFailure: () => (canvas.hidden = true),
            space,
            foot,
            canvas,
            inner,
            clock,
            readout,
            weather
        })
    }, [scene, weather])

    useEffect(() => {
        landscape.current?.setActive(active)
    }, [active, scene, weather])

    return (
        <footer aria-label='Footer' className='lm-space' ref={spaceRef}>
            <div className='lm-foot' data-panorama={combined || undefined}>
                <div className='lm-pan'>
                    <div className='lm-shore' ref={footRef}>
                        <canvas aria-label={labels[scene]} ref={canvasRef} role='img' />
                        <div className='lm-fade' />
                        {controls.map((landmark) => (
                            <button
                                key={landmark}
                                className='lm-action'
                                data-scene={landmark}
                                onClick={() =>
                                    setActive((value) => ({
                                        ...value,
                                        [landmark]: !value[landmark]
                                    }))
                                }
                                type='button'
                            >
                                <span aria-hidden='true'>{active[landmark] ? '−' : '+'}</span>
                                <span className='lm-caption'>
                                    {actions[landmark][active[landmark] ? 1 : 0]}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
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
                                {summary ?? 'Calm'}
                            </button>
                            <span className='lm-loc'>
                                <span>Lemmer ·{'\u00A0'}</span>
                                <time
                                    aria-label='00:00:00'
                                    className='lm-clock'
                                    dateTime='00:00:00'
                                    ref={clockRef}
                                >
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
