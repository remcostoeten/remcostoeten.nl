'use client'

import { useEffect, useRef } from 'react'

import { playWhileVisible } from './tile-motion'

const loop = 'motion-safe:in-data-loop:animate-[var(--motion)_7s_var(--ease-glyph)_infinite]'
const diamond = 'm0 8 14-8 14 8-14 8Z'
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1 } as const

function ClickDrawing() {
    return (
        <>
            <g {...line} strokeOpacity='0.35'>
                <path d={diamond} transform='translate(26 6)' />
                <path d={diamond} transform='translate(10 15.5)' />
                <path d={diamond} transform='translate(26 25)' />
                <path d={diamond} strokeDasharray='2 2' transform='translate(42 15.5)' />
            </g>
            <g className={`${loop} [--motion:pk-step-lift]`}>
                <path
                    d={diamond}
                    fill='var(--color-page-bg)'
                    stroke='currentColor'
                    transform='translate(42 15.5)'
                />
                <path d='m7 4 7-4 7 4-7 4Z' fill='currentColor' transform='translate(42 19.5)' />
            </g>
            <g transform='translate(59 25)'>
                <path
                    className={`${loop} translate-x-[10px] translate-y-[12px] [--motion:pk-step-click]`}
                    d='M0 0v14l3.8-3.4 2.4 5.2 2.6-1.2-2.4-5.1H11Z'
                    fill='currentColor'
                    stroke='var(--color-page-bg)'
                    strokeLinejoin='round'
                    strokeWidth='1.5'
                />
            </g>
        </>
    )
}

function EditDrawing() {
    return (
        <g transform='translate(20 15) skewY(-14)'>
            <rect {...line} height='36' rx='4' strokeOpacity='0.35' width='40' x='-5' y='-1' />
            <rect
                fill='var(--color-page-bg)'
                height='36'
                rx='4'
                stroke='currentColor'
                width='40'
                y='2'
            />
            <path
                className={`${loop} origin-left [--motion:pk-step-type] [transform-box:fill-box]`}
                d='M7 10h26v3H7z'
                fill='currentColor'
            />
            <path d='M7 18h18' {...line} strokeOpacity='0.45' />
            <path d='M7 29h26' {...line} strokeOpacity='0.45' />
            <circle
                className={`${loop} [--motion:pk-step-slide]`}
                cx='11'
                cy='29'
                fill='currentColor'
                r='3'
            />
        </g>
    )
}

function Sheet() {
    return (
        <>
            <rect fill='var(--color-page-bg)' height='36' rx='4' stroke='currentColor' width='32' />
            <path d='m10 8-3 3 3 3M15 8l3 3-3 3' {...line} />
            <path d='M7 20h17M7 26h11' {...line} strokeOpacity='0.45' />
        </>
    )
}

function CopyDrawing() {
    return (
        <g transform='translate(15 13) skewY(-14)'>
            <g opacity='0.5'>
                <Sheet />
            </g>
            <g className={`${loop} [--motion:pk-step-copy]`}>
                <Sheet />
            </g>
        </g>
    )
}

const steps = [
    { label: 'Click one', delay: '0s', Drawing: ClickDrawing },
    { label: 'Edit the props', delay: '-4.69s', Drawing: EditDrawing },
    { label: 'Copy the code', delay: '-2.24s', Drawing: CopyDrawing }
] as const

export function WallSteps() {
    const ref = useRef<HTMLOListElement>(null)

    useEffect(() => playWhileVisible(ref.current), [])

    return (
        <ol
            className='-mr-px grid grid-cols-3 border-b border-(--color-border-subtle) bg-(--color-project-card-inner) [--color-page-bg:var(--color-project-card-inner)]'
            ref={ref}
        >
            {steps.map(({ label, delay, Drawing }) => (
                <li
                    className='flex items-center gap-3 border-r border-(--color-border-subtle) px-4 py-3 text-[13px] max-sm:flex-col max-sm:gap-1 max-sm:px-1 max-sm:text-[12px]'
                    key={label}
                >
                    <svg
                        aria-hidden='true'
                        className='h-14 w-20 shrink-0 overflow-visible text-foreground'
                        viewBox='0 0 80 56'
                    >
                        <Drawing />
                    </svg>
                    <span
                        className={`${loop} text-muted-foreground [--motion:pk-step-label]`}
                        style={{ animationDelay: delay }}
                    >
                        {label}
                    </span>
                </li>
            ))}
        </ol>
    )
}
