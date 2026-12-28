'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type Ref } from 'react'

import { cn } from '@/core/utils/cn'

import { useFilmstrip } from '../hooks/use-filmstrip'
import type { TrimRange } from '../types/media'
import { formatTimecode } from '../utils/format'
import { formatTick, rulerTicks, timeAtPointer } from '../utils/timeline'

export type ScrubPhase = 'start' | 'move' | 'end'

export type TrimEdge = 'start' | 'end'

type Props = {
    fileUrl: string
    duration: number
    trim: TrimRange
    playheadRef: Ref<HTMLDivElement>
    onScrub: (time: number, phase: ScrubPhase) => void
    onTrim: (range: TrimRange, edge: TrimEdge) => void
    onCommit: () => void
}

const WIDTH_STEP = 48
const LABEL_ROOM = 32

function rangeFor(trim: TrimRange, edge: TrimEdge, time: number): TrimRange {
    return edge === 'start' ? { start: time, end: trim.end } : { start: trim.start, end: time }
}

export function MediaTimeline({
    fileUrl,
    duration,
    trim,
    playheadRef,
    onScrub,
    onTrim,
    onCommit
}: Props) {
    const rootRef = useRef<HTMLDivElement>(null)
    const trackRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const dragRef = useRef<{ kind: 'scrub' | TrimEdge; rect: DOMRect; time: number } | null>(null)
    const [width, setWidth] = useState(0)
    const ready = duration > 0

    useFilmstrip(canvasRef, fileUrl, duration, Math.round(width / WIDTH_STEP) * WIDTH_STEP)

    useEffect(() => {
        const root = rootRef.current
        if (!root) return
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
        observer.observe(root)
        return () => observer.disconnect()
    }, [])

    const startPct = ready ? (trim.start / duration) * 100 : 0
    const endPct = ready ? (trim.end / duration) * 100 : 100
    const ticks = rulerTicks(duration, width)
    const step = ticks.length > 1 ? ticks[1] - ticks[0] : 1

    function begin(event: PointerEvent<HTMLElement>, kind: 'scrub' | TrimEdge) {
        const track = trackRef.current
        if (!ready || !track || event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        dragRef.current = { kind, rect: track.getBoundingClientRect(), time: 0 }
        move(event, 'start')
    }

    function move(event: PointerEvent<HTMLElement>, phase: ScrubPhase = 'move') {
        const drag = dragRef.current
        if (!drag) return
        const time = timeAtPointer(event.clientX, drag.rect, duration)
        drag.time = time
        if (drag.kind === 'scrub') onScrub(time, phase)
        else onTrim(rangeFor(trim, drag.kind, time), drag.kind)
    }

    function end() {
        const drag = dragRef.current
        if (!drag) return
        dragRef.current = null
        if (drag.kind === 'scrub') onScrub(drag.time, 'end')
        else onCommit()
    }

    function nudge(event: KeyboardEvent<HTMLDivElement>, edge: TrimEdge) {
        if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault()
            event.stopPropagation()
            onTrim(rangeFor(trim, edge, event.key === 'Home' ? 0 : duration), edge)
            return
        }
        const direction = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key]
        if (!direction) return
        event.preventDefault()
        event.stopPropagation()
        const current = edge === 'start' ? trim.start : trim.end
        onTrim(rangeFor(trim, edge, current + direction * (event.shiftKey ? 1 : 0.1)), edge)
    }

    function handle(edge: TrimEdge) {
        const value = edge === 'start' ? trim.start : trim.end
        return (
            <div
                aria-label={edge === 'start' ? 'Trim start' : 'Trim end'}
                aria-valuemax={duration}
                aria-valuemin={0}
                aria-valuenow={Number(value.toFixed(2))}
                aria-valuetext={formatTimecode(value)}
                className={cn(
                    'absolute inset-y-0 z-20 flex w-3 cursor-ew-resize touch-none items-center justify-center bg-foreground outline-none [transition:background-color_150ms_ease] hover:bg-foreground/85 focus-visible:bg-foreground/70',
                    edge === 'start' ? 'rounded-l-sm' : '-translate-x-full rounded-r-sm'
                )}
                onKeyDown={(event) => nudge(event, edge)}
                onKeyUp={(event) => {
                    if (/^(Arrow|Home|End)/.test(event.key)) onCommit()
                }}
                onPointerDown={(event) => {
                    event.stopPropagation()
                    begin(event, edge)
                }}
                role='slider'
                style={{ left: `${edge === 'start' ? startPct : endPct}%` }}
                tabIndex={ready ? 0 : -1}
            >
                <span aria-hidden className='h-4 w-px bg-background/70' />
            </div>
        )
    }

    return (
        <div
            className={cn(
                '@container relative touch-none select-none',
                ready ? 'cursor-col-resize' : 'pointer-events-none opacity-50'
            )}
            onLostPointerCapture={end}
            onPointerCancel={end}
            onPointerDown={(event) => begin(event, 'scrub')}
            onPointerMove={(event) => move(event)}
            onPointerUp={end}
            ref={rootRef}
        >
            <div aria-hidden className='relative h-5'>
                {ticks.map((time) => {
                    const left = (time / duration) * width
                    return (
                        <span
                            className='absolute bottom-0 flex h-full items-end'
                            key={time}
                            style={{ left: `${(time / duration) * 100}%` }}
                        >
                            <span className='h-1.5 w-px bg-muted-foreground/50' />
                            {left < width - LABEL_ROOM ? (
                                <span className='mb-1.5 ml-1 font-mono text-[10px] leading-none text-muted-foreground tabular-nums'>
                                    {formatTick(time, step)}
                                </span>
                            ) : null}
                        </span>
                    )
                })}
            </div>
            <div className='relative h-14 overflow-hidden rounded-sm bg-muted/60' ref={trackRef}>
                <canvas aria-hidden className='absolute inset-0 size-full' ref={canvasRef} />
                <div
                    aria-hidden
                    className='absolute inset-y-0 left-0 bg-black/60'
                    style={{ width: `${startPct}%` }}
                />
                <div
                    aria-hidden
                    className='absolute inset-y-0 right-0 bg-black/60'
                    style={{ left: `${endPct}%` }}
                />
                <div
                    aria-hidden
                    className='absolute inset-y-0 border-y-2 border-foreground'
                    style={{ left: `${startPct}%`, width: `${endPct - startPct}%` }}
                />
                {handle('start')}
                {handle('end')}
            </div>
            <div
                aria-label='Playhead'
                aria-valuemax={duration}
                aria-valuemin={0}
                className='group/playhead pointer-events-none absolute inset-y-0 left-0 z-30 w-px translate-x-[calc(var(--t,0)*100cqw)] bg-foreground outline-none'
                ref={playheadRef}
                role='slider'
                tabIndex={ready ? 0 : -1}
            >
                <span
                    aria-hidden
                    className='absolute top-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-b-sm bg-foreground [transition:scale_150ms_ease] group-focus-visible/playhead:scale-125'
                />
            </div>
        </div>
    )
}
