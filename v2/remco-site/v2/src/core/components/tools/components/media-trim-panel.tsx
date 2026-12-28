'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { Pause, Play, Repeat, RotateCcw, StepBack, StepForward, Undo2 } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { cn } from '@/core/utils/cn'

import type { TrimRange } from '../types/media'
import { formatRange, formatSeconds, formatTimecode } from '../utils/format'
import { clampTime, FRAME_SECONDS } from '../utils/timeline'
import { MediaTimeline, type ScrubPhase, type TrimEdge } from './media-timeline'

type Props = {
    fileUrl: string
    trim: TrimRange
    duration: number
    canUndo: boolean
    onMetadata: (duration: number) => void
    onChange: (trim: TrimRange) => void
    onCommit: () => void
    onUndo: () => void
    onReset: () => void
}

const EDGE = 0.01

function isTyping(target: EventTarget | null) {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
    )
}

function Key({ children }: { children: ReactNode }) {
    return (
        <kbd className='rounded-[3px] border border-(--color-border-subtle) px-1 font-mono text-[10px] leading-4 text-muted-foreground'>
            {children}
        </kbd>
    )
}

export function MediaTrimPanel({
    fileUrl,
    trim,
    duration,
    canUndo,
    onMetadata,
    onChange,
    onCommit,
    onUndo,
    onReset
}: Props) {
    const videoRef = useRef<HTMLVideoElement>(null)
    const playheadRef = useRef<HTMLDivElement>(null)
    const clockRef = useRef<HTMLSpanElement>(null)
    const trimRef = useRef(trim)
    const loopRef = useRef(false)
    const commitRef = useRef(false)
    const scrubRef = useRef({ resume: false, frame: 0, target: 0 })
    const [playing, setPlaying] = useState(false)
    const [loop, setLoop] = useState(false)
    const [, setCommits] = useState(0)
    const [failedUrl, setFailedUrl] = useState<string | null>(null)
    const previewFailed = failedUrl === fileUrl
    const ready = duration > 0

    const selectedLength = Math.max(0, trim.end - trim.start)
    const isFullSelection = ready && trim.start <= EDGE && trim.end >= duration - EDGE

    useEffect(() => {
        trimRef.current = trim
        loopRef.current = loop
        if (!commitRef.current) return
        commitRef.current = false
        onCommit()
    })

    function commit() {
        commitRef.current = true
        setCommits((count) => count + 1)
    }

    function paint(time: number) {
        const playhead = playheadRef.current
        if (playhead) {
            playhead.style.setProperty('--t', String(ready ? time / duration : 0))
            playhead.setAttribute('aria-valuenow', time.toFixed(2))
            playhead.setAttribute('aria-valuetext', formatTimecode(time))
        }
        if (clockRef.current) clockRef.current.textContent = formatTimecode(time)
    }

    useEffect(() => {
        const video = videoRef.current
        if (!video) return
        let frame = 0

        function tick() {
            frame = 0
            if (!video) return
            const { start, end } = trimRef.current
            if (!video.paused && video.currentTime >= end - EDGE) {
                if (loopRef.current) video.currentTime = start
                else {
                    video.pause()
                    video.currentTime = end
                }
            }
            paint(video.currentTime)
            if (!video.paused) frame = requestAnimationFrame(tick)
        }

        function started() {
            setPlaying(true)
            cancelAnimationFrame(frame)
            frame = requestAnimationFrame(tick)
        }

        function stopped() {
            setPlaying(false)
            if (video) paint(video.currentTime)
        }

        function moved() {
            if (video && video.paused) paint(video.currentTime)
        }

        video.addEventListener('play', started)
        video.addEventListener('pause', stopped)
        video.addEventListener('seeked', moved)
        video.addEventListener('loadeddata', moved)
        return () => {
            cancelAnimationFrame(frame)
            video.removeEventListener('play', started)
            video.removeEventListener('pause', stopped)
            video.removeEventListener('seeked', moved)
            video.removeEventListener('loadeddata', moved)
        }
    }, [duration])

    function seek(time: number, fast = false) {
        const video = videoRef.current
        if (!video || !ready) return
        const scrub = scrubRef.current
        const target = clampTime(time, duration)
        paint(target)
        scrub.target = target
        cancelAnimationFrame(scrub.frame)
        if (!fast) {
            scrub.frame = 0
            video.currentTime = target
            return
        }
        scrub.frame = requestAnimationFrame(() => {
            scrub.frame = 0
            if (typeof video.fastSeek === 'function') video.fastSeek(scrub.target)
            else video.currentTime = scrub.target
        })
    }

    function play() {
        const video = videoRef.current
        if (!video || !ready) return
        const { start, end } = trimRef.current
        if (video.currentTime < start - EDGE || video.currentTime >= end - EDGE) seek(start)
        void video.play().catch(() => setPlaying(false))
    }

    function togglePlay() {
        const video = videoRef.current
        if (!video) return
        if (video.paused) play()
        else video.pause()
    }

    function step(seconds: number) {
        const video = videoRef.current
        if (!video) return
        video.pause()
        seek(video.currentTime + seconds)
    }

    function scrub(time: number, phase: ScrubPhase) {
        const video = videoRef.current
        if (!video) return
        if (phase === 'start') {
            scrubRef.current.resume = !video.paused
            video.pause()
        }
        seek(time, phase !== 'end')
        if (phase === 'end' && scrubRef.current.resume) play()
    }

    function trimTo(range: TrimRange, edge: TrimEdge) {
        videoRef.current?.pause()
        onChange(range)
        seek(edge === 'start' ? range.start : range.end, true)
    }

    function markAt(edge: TrimEdge) {
        const video = videoRef.current
        if (!video || !ready) return
        const time = video.currentTime
        commit()
        onChange(
            edge === 'start' ? { start: time, end: trim.end } : { start: trim.start, end: time }
        )
    }

    function onKeyDown(event: KeyboardEvent<HTMLElement>) {
        if (!ready || isTyping(event.target) || event.altKey) return
        const onButton = event.target instanceof HTMLButtonElement
        const onSlider =
            event.target instanceof HTMLElement && event.target.getAttribute('role') === 'slider'
        const key = event.key.toLowerCase()
        const mod = event.metaKey || event.ctrlKey
        if (mod) {
            if (key !== 'z' || !canUndo) return
            event.preventDefault()
            onUndo()
            return
        }
        if ((key === ' ' && !onButton) || key === 'k') togglePlay()
        else if (key === 'arrowleft' || (onSlider && key === 'arrowdown'))
            step(event.shiftKey ? -1 : -FRAME_SECONDS)
        else if (key === 'arrowright' || (onSlider && key === 'arrowup'))
            step(event.shiftKey ? 1 : FRAME_SECONDS)
        else if (key === 'i') markAt('start')
        else if (key === 'o') markAt('end')
        else if (key === '[') seek(trim.start)
        else if (key === ']') seek(trim.end)
        else if (key === 'home') seek(0)
        else if (key === 'end') seek(duration)
        else if (key === 'l') setLoop(!loop)
        else return
        event.preventDefault()
    }

    return (
        <section
            aria-label='Trim editor'
            className='tool-panel flex flex-col gap-3 p-3'
            onKeyDown={onKeyDown}
        >
            <header className='flex flex-wrap items-center justify-between gap-2'>
                <div className='flex flex-col'>
                    <p className='text-sm text-foreground'>Trim your clip (optional)</p>
                    <p className='text-xs text-muted-foreground'>
                        Scrub the timeline, then drag the handles or press I and O to keep a part.
                    </p>
                </div>
                <p className='text-xs text-muted-foreground tabular-nums'>
                    In {formatTimecode(trim.start)} · Out {formatTimecode(trim.end)}
                </p>
            </header>

            <video
                className='max-h-80 w-full cursor-pointer bg-black/40'
                onClick={togglePlay}
                onError={() => setFailedUrl(fileUrl)}
                onLoadedMetadata={(event) => onMetadata(event.currentTarget.duration)}
                playsInline
                preload='auto'
                ref={videoRef}
                src={fileUrl}
            />

            <div className='flex flex-wrap items-center gap-1'>
                <Button
                    aria-label={playing ? 'Pause' : 'Play'}
                    className='h-7 w-8 px-0'
                    disabled={!ready}
                    onClick={togglePlay}
                    size='sm'
                    variant='ghost'
                >
                    {playing ? (
                        <Pause aria-hidden className='size-3.5' />
                    ) : (
                        <Play aria-hidden className='size-3.5' />
                    )}
                </Button>
                <Button
                    aria-label='Previous frame'
                    className='h-7 w-8 px-0'
                    disabled={!ready}
                    onClick={() => step(-FRAME_SECONDS)}
                    size='sm'
                    variant='ghost'
                >
                    <StepBack aria-hidden className='size-3.5' />
                </Button>
                <Button
                    aria-label='Next frame'
                    className='h-7 w-8 px-0'
                    disabled={!ready}
                    onClick={() => step(FRAME_SECONDS)}
                    size='sm'
                    variant='ghost'
                >
                    <StepForward aria-hidden className='size-3.5' />
                </Button>
                <p className='mx-2 font-mono text-xs text-muted-foreground tabular-nums'>
                    <span className='text-foreground' ref={clockRef}>
                        {formatTimecode(0)}
                    </span>{' '}
                    / {formatTimecode(duration)}
                </p>
                <Button
                    className='ml-auto h-7 gap-1.5 px-2 text-xs'
                    disabled={!ready}
                    onClick={() => markAt('start')}
                    size='sm'
                    variant='ghost'
                >
                    Set in <Key>I</Key>
                </Button>
                <Button
                    className='h-7 gap-1.5 px-2 text-xs'
                    disabled={!ready}
                    onClick={() => markAt('end')}
                    size='sm'
                    variant='ghost'
                >
                    Set out <Key>O</Key>
                </Button>
                <Button
                    aria-pressed={loop}
                    className={cn(
                        'h-7 gap-1.5 px-2 text-xs',
                        loop ? 'text-foreground' : 'text-muted-foreground'
                    )}
                    disabled={!ready}
                    onClick={() => setLoop(!loop)}
                    size='sm'
                    variant='ghost'
                >
                    <Repeat aria-hidden className='size-3.5' />
                    Loop
                </Button>
            </div>

            <MediaTimeline
                duration={duration}
                fileUrl={fileUrl}
                onCommit={commit}
                onScrub={scrub}
                onTrim={trimTo}
                playheadRef={playheadRef}
                trim={trim}
            />

            <p aria-live='polite' className='text-xs text-muted-foreground'>
                {previewFailed
                    ? 'Preview unavailable, export still works.'
                    : !ready
                      ? 'The browser cannot preview this codec, so trimming is unavailable. Converting still processes the whole clip.'
                      : isFullSelection
                        ? 'Full clip selected. The whole video will be processed.'
                        : `Keeps ${formatRange(trim.start, trim.end)} - ${formatSeconds(selectedLength)} (${((selectedLength / duration) * 100).toFixed(0)}% of source).`}
            </p>

            <div className='flex flex-wrap items-center gap-2'>
                <Button
                    className='h-7 gap-1.5 px-2 text-xs'
                    aria-disabled={!canUndo}
                    onClick={() => onUndo()}
                    size='sm'
                    variant='ghost'
                >
                    <Undo2 aria-hidden className='size-3.5' />
                    Undo trim
                </Button>
                <Button
                    className='h-7 gap-1.5 px-2 text-xs'
                    aria-disabled={isFullSelection || !ready}
                    onClick={() => onReset()}
                    size='sm'
                    variant='ghost'
                >
                    <RotateCcw aria-hidden className='size-3.5' />
                    Reset trim
                </Button>
                <p className='ml-auto hidden items-center gap-1.5 text-[11px] text-muted-foreground sm:flex'>
                    <Key>Space</Key> play <Key>←</Key>
                    <Key>→</Key> frame <Key>[</Key>
                    <Key>]</Key> jump <Key>L</Key> loop
                </p>
            </div>
        </section>
    )
}
