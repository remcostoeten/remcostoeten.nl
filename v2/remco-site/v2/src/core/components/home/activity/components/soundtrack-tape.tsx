'use client'

import { useEffect, useRef, useState } from 'react'

import { useInView } from '@/core/hooks/use-in-view'
import type { LivePlayback } from '@/core/hooks/use-now-playing'
import { cn } from '@/core/utils/cn'

import { formatClock } from '../utils/soundtrack'

type DotsProps = {
    durationMs: number
    offsetMs?: number
    running?: boolean
    className?: string
    onEnd?: () => void
}

const reelDigits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]
const wrapPosition = 10

export function Dots({ durationMs, offsetMs = 0, running = true, className, onEnd }: DotsProps) {
    const timing = {
        animationDuration: `${durationMs}ms`,
        animationDelay: `-${Math.min(offsetMs, durationMs)}ms`,
        animationPlayState: running ? 'running' : 'paused'
    }
    return (
        <span aria-hidden='true' className={cn('ac-dots', className)}>
            <i className='ac-dots-fill' onAnimationEnd={onEnd} style={timing} />
            <i className='ac-dots-head' style={timing} />
        </span>
    )
}

function Digit({ value }: { value: number }) {
    const [position, setPosition] = useState(value)
    const [snap, setSnap] = useState(false)
    const previous = useRef(value)

    useEffect(() => {
        const from = previous.current
        previous.current = value
        if (from === value) return
        setSnap(false)
        setPosition(from === 9 && value === 0 ? wrapPosition : value)
    }, [value])

    return (
        <span className='inline-block h-[1.25em] overflow-hidden'>
            <span
                className={cn(
                    'grid auto-rows-[1.25em]',
                    !snap &&
                        'transition-transform duration-280 ease-(--ease-out-quint) motion-reduce:transition-none'
                )}
                onTransitionEnd={() => {
                    if (position !== wrapPosition) return
                    setSnap(true)
                    setPosition(0)
                }}
                style={{ transform: `translateY(${-position * 1.25}em)` }}
            >
                {reelDigits.map((digit, row) => (
                    <span key={row}>{digit}</span>
                ))}
            </span>
        </span>
    )
}

function RollingClock({ text }: { text: string }) {
    return (
        <span aria-hidden='true' className='inline-flex'>
            {[...text].map((char, slot) => {
                const key = `${text.length}-${slot}`
                return char === ':' ? (
                    <span key={key}>:</span>
                ) : (
                    <Digit key={key} value={Number(char)} />
                )
            })}
        </span>
    )
}

type TapeProps = {
    live: LivePlayback
}

function wholeSeconds(ms: number) {
    return Math.floor(ms / 1000) * 1000
}

export function Tape({ live }: TapeProps) {
    const { durationMs, progressMs, receivedAt } = live
    const ref = useRef<HTMLSpanElement>(null)
    const visible = useInView(ref)
    const [elapsed, setElapsed] = useState(wholeSeconds(progressMs))
    const [offset] = useState(progressMs)

    useEffect(() => {
        if (!visible) return
        function tick() {
            setElapsed(
                wholeSeconds(Math.min(durationMs, progressMs + performance.now() - receivedAt))
            )
        }
        tick()
        const timer = setInterval(tick, 250)
        return () => clearInterval(timer)
    }, [durationMs, progressMs, receivedAt, visible])

    return (
        <span
            ref={ref}
            className='flex flex-1 items-center gap-2.5 font-mono text-[10px] leading-[1.25] text-foreground tabular-nums'
        >
            <span className='flex items-center gap-1.5 uppercase'>
                <i className='size-[5px] animate-[ac-pulse_1.6s_ease-in-out_infinite] rounded-full bg-[#1ed760] motion-reduce:animate-none' />
                Live
            </span>
            <RollingClock text={formatClock(elapsed)} />
            <Dots className='flex-1' durationMs={durationMs} offsetMs={offset} />
            <span aria-hidden='true' className='text-muted-foreground'>
                -{formatClock(durationMs - elapsed)}
            </span>
        </span>
    )
}
