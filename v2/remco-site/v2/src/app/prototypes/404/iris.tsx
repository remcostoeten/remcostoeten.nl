import { useState } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'

export function Iris() {
    const [angle, setAngle] = useState(23)
    const still = useReducedMotion()
    return (
        <div className='px-4 pb-5'>
            <svg
                viewBox='-320 -206 640 412'
                className='mx-auto w-full max-w-[min(74svh,640px)] touch-pan-y select-none'
                fill='none'
                stroke='currentColor'
                onPointerMove={(event) => {
                    if (still) return
                    const box = event.currentTarget.getBoundingClientRect()
                    const x = (event.clientX - box.left) / box.width - 0.5
                    const y = (event.clientY - box.top) / box.height - 0.5
                    event.currentTarget.style.setProperty(
                        '--gaze',
                        `translate(${x * 66}px,${y * 34}px)`
                    )
                    event.currentTarget.style.setProperty('--turn', `rotate(${x * 44}deg)`)
                    if (event.buttons)
                        setAngle(Math.max(0, Math.min(90, Math.round((x + 0.5) * 90))))
                }}
                onPointerLeave={(e) => e.currentTarget.removeAttribute('style')}
            >
                <title>Drag to turn the iris</title>
                <defs>
                    <path
                        id='star404'
                        d='M0 -13Q1 -1 9 0Q1 1 0 13Q-1 1 -9 0Q-1 -1 0 -13'
                        fill='currentColor'
                    />
                </defs>
                <g className='text-muted-foreground'>
                    <path d='M-298 0H298M0 -202V202' strokeDasharray='1 5' />
                    <circle r='183' strokeDasharray='1 5' />
                    {[-1, 1].map((side) => (
                        <g key={side} transform={`scale(${side} 1)`}>
                            <use href='#star404' x='262' />
                            <use href='#star404' x='196' y='-81' />
                            <use href='#star404' x='196' y='81' />
                            {Array.from({ length: 10 }, (_, i) => (
                                <path
                                    key={i}
                                    d={`M146 ${i * 3 - 14} Q220 ${i * 10 - 45} 245 0`}
                                    strokeWidth='.65'
                                />
                            ))}
                        </g>
                    ))}
                </g>
                <g style={{ transform: 'var(--turn)', transition: 'transform 200ms ease-out' }}>
                    {Array.from({ length: 72 }, (_, i) => (
                        <ellipse
                            key={i}
                            rx={32 + angle * 0.65}
                            ry={144 + angle * 0.27}
                            transform={`rotate(${i * 5}) translate(0 -14) rotate(${angle})`}
                            strokeWidth='.72'
                        />
                    ))}
                </g>
                <path
                    d='M-145 0Q0 -154 145 0Q0 154 -145 0Z'
                    fill='var(--color-page-bg)'
                    strokeWidth='2'
                />
                <g style={{ transform: 'var(--gaze)', transition: 'transform 160ms ease-out' }}>
                    <circle r='53' fill='currentColor' />
                    {Array.from({ length: 96 }, (_, i) => (
                        <path
                            key={i}
                            d={`M0 ${18 + angle * 0.2 + (i % 4)}V${51 - (i % 5)}`}
                            transform={`rotate(${i * 3.75})`}
                            stroke='var(--color-page-bg)'
                            strokeWidth={i % 3 ? 1 : 1.8}
                        />
                    ))}
                    <circle r='7' cx='-11' cy='-11' fill='var(--color-page-bg)' />
                </g>
            </svg>
            <label className='mx-auto flex max-w-xs items-center gap-4 font-mono text-xs text-muted-foreground'>
                Aperture
                <input
                    className='h-10 min-w-0 flex-1 cursor-ew-resize accent-foreground'
                    type='range'
                    min='0'
                    max='90'
                    value={angle}
                    onChange={(e) => setAngle(+e.target.value)}
                />
                <output className='w-8 text-right'>{angle}°</output>
            </label>
        </div>
    )
}
