'use client'

import { useState, type KeyboardEvent, type PointerEvent } from 'react'

const visitors = [
    4, 6, 5, 8, 7, 9, 6, 8, 11, 10, 9, 12, 14, 11, 13, 19, 15, 15, 12, 15, 16, 14, 22, 14, 18, 14,
    10, 12, 13, 9
]
const first = Date.UTC(2026, 10, 14)
const day = 86_400_000
const format = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC'
})
const width = 300
const height = 130
const last = visitors.length - 1
const points = visitors.map((value, index) => ({
    x: (index / last) * width,
    y: height - (value / 25) * height
}))
const line = points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

export function Chart() {
    const [active, setActive] = useState(last)
    const point = points[active]

    function onMove(event: PointerEvent<HTMLDivElement>) {
        const { left, width: size } = event.currentTarget.getBoundingClientRect()
        const index = Math.round(((event.clientX - left) / size) * last)
        setActive(Math.min(Math.max(index, 0), last))
    }

    function onKeyDown(event: KeyboardEvent) {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
        if (!step) return
        event.preventDefault()
        event.nativeEvent.stopImmediatePropagation()
        setActive((current) => Math.min(Math.max(current + step, 0), last))
    }

    return (
        <div className='flex h-64 flex-col p-4'>
            <p className='text-xs text-muted-foreground'>
                Visitors, {format.format(first + active * day)}
            </p>
            <p className='text-2xl font-medium tabular-nums'>{visitors[active]}</p>
            <div
                aria-label='Visitors per day'
                aria-valuemax={last}
                aria-valuemin={0}
                aria-valuenow={active}
                aria-valuetext={`${format.format(first + active * day)}, ${visitors[active]} visitors`}
                className='group/chart relative mt-auto h-32 cursor-crosshair touch-pan-y outline-none'
                onKeyDown={onKeyDown}
                onPointerDown={onMove}
                onPointerLeave={() => setActive(last)}
                onPointerMove={onMove}
                role='slider'
                tabIndex={0}
            >
                <svg
                    aria-hidden='true'
                    className='absolute inset-0 size-full overflow-visible'
                    preserveAspectRatio='none'
                    viewBox={`0 0 ${width} ${height}`}
                >
                    {[0, 0.4, 0.8].map((share) => (
                        <path
                            className='stroke-(--color-border-subtle)'
                            d={`M0 ${height - share * height}H${width}`}
                            key={share}
                            vectorEffect='non-scaling-stroke'
                        />
                    ))}
                    <polygon
                        className='fill-blue-500/12'
                        points={`0,${height} ${line} ${width},${height}`}
                    />
                    <polyline
                        className='fill-none stroke-blue-500 stroke-[1.5]'
                        points={line}
                        strokeLinejoin='round'
                        vectorEffect='non-scaling-stroke'
                    />
                    <path
                        className='stroke-foreground/30 group-focus-visible/chart:stroke-foreground'
                        d={`M${point.x} 0V${height}`}
                        vectorEffect='non-scaling-stroke'
                    />
                </svg>
                <span
                    className='absolute size-2 -translate-1/2 rounded-full bg-blue-500'
                    style={{
                        left: `${(point.x / width) * 100}%`,
                        top: `${(point.y / height) * 100}%`
                    }}
                />
            </div>
            <p className='mt-2 flex justify-between font-mono text-[9px] text-muted-foreground'>
                <span>{format.format(first)}</span>
                <span>{format.format(first + last * day)}</span>
            </p>
        </div>
    )
}
