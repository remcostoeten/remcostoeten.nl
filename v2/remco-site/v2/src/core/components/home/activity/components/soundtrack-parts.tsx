'use client'

import Image from 'next/image'
import type { ReactNode, Ref } from 'react'

import { cn } from '@/core/utils/cn'
import type { SoundtrackEntry } from '@/types/semantics'

import { dayFormat, formatDuration, formatMoment, trackHref } from '../utils/soundtrack'

type DiscProps = {
    image: string
    size: number
    spinning: boolean
}

export function Disc({ image, size, spinning }: DiscProps) {
    const label = Math.round(size * 0.4)
    return (
        <span
            className='relative grid shrink-0 place-items-center rounded-full bg-[repeating-radial-gradient(circle,#0b0b0b_0_1.5px,#1b1b1b_1.5px_3px)] shadow-[0_0_0_1px_#000]'
            style={{
                width: size,
                height: size,
                animation: 'ac-spin 3.6s linear infinite',
                animationPlayState: spinning ? 'running' : 'paused'
            }}
        >
            <Image
                alt=''
                className='rounded-full object-cover'
                height={label}
                sizes={`${label}px`}
                src={image}
                style={{ width: label, height: label }}
                width={label}
            />
        </span>
    )
}

type ProgressProps = {
    index: number
    running: boolean
    onEnd: () => void
}

export function Progress({ index, running, onEnd }: ProgressProps) {
    return (
        <div className='mx-3 mb-2.5 h-px overflow-hidden bg-(--color-border-subtle)'>
            <i
                key={index}
                className='block h-full origin-left animate-[ac-progress_6s_linear_forwards] bg-foreground/50'
                onAnimationEnd={onEnd}
                style={{ animationPlayState: running ? 'running' : 'paused' }}
            />
        </div>
    )
}

function Chevron({ d }: { d: string }) {
    return (
        <svg
            viewBox='0 0 12 12'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.25'
            strokeLinecap='round'
            strokeLinejoin='round'
            aria-hidden='true'
        >
            <path d={d} />
        </svg>
    )
}

type PagerProps = {
    index: number
    count: number
    onStep: (direction: number) => void
}

export function Pager({ index, count, onStep }: PagerProps) {
    return (
        <div className='ac-pager'>
            <button type='button' aria-label='Previous commit' onClick={() => onStep(-1)}>
                <Chevron d='M7.5 2.5 4 6l3.5 3.5' />
            </button>
            <span>
                {index + 1} / {count}
            </span>
            <button type='button' aria-label='Next commit' onClick={() => onStep(1)}>
                <Chevron d='M4.5 2.5 8 6 4.5 9.5' />
            </button>
        </div>
    )
}

type SwapProps = {
    peek: boolean
    main: ReactNode
    alt: ReactNode
    ref?: Ref<HTMLSpanElement>
}

export function Swap({ peek, main, alt, ref }: SwapProps) {
    return (
        <span ref={ref} className='grid min-w-0 flex-1'>
            <span
                className={cn(
                    'col-start-1 row-start-1 grid min-w-0 content-center gap-1 transition-[opacity,transform] duration-200 ease-out',
                    peek && 'pointer-events-none -translate-y-1 opacity-0'
                )}
            >
                {main}
            </span>
            {alt && (
                <span
                    aria-hidden={!peek}
                    className={cn(
                        'col-start-1 row-start-1 grid min-w-0 content-center gap-1 transition-[opacity,transform] duration-200 ease-out',
                        !peek && 'pointer-events-none translate-y-1 opacity-0'
                    )}
                >
                    {alt}
                </span>
            )}
        </span>
    )
}

type LinesProps = {
    entry: SoundtrackEntry
    side: number
}

export function CommitLines({ entry, side }: LinesProps) {
    const { commit, track } = entry
    return (
        <>
            <span className='truncate font-mono text-[10px] text-muted-foreground uppercase'>
                Side {String.fromCharCode(65 + side)} ·{' '}
                <b className='font-medium text-foreground normal-case'>{commit.repo}</b> ·{' '}
                {dayFormat.format(new Date(commit.date))}
            </span>
            <a
                className='truncate text-sm text-foreground decoration-foreground/40 underline-offset-3 outline-none hover:underline focus-visible:underline'
                href={commit.url}
                rel='noopener'
                target='_blank'
                title={commit.message}
            >
                {commit.message}
            </a>
            <a
                className='truncate text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground'
                href={trackHref(track)}
                rel='noopener'
                target='_blank'
            >
                {track.name} · {track.artist}
            </a>
        </>
    )
}

export function DetailLines({ entry }: { entry: SoundtrackEntry }) {
    const { commit, track } = entry
    const details = track.details
    if (!details) return null
    return (
        <>
            <span className='truncate font-mono text-[10px] text-muted-foreground uppercase'>
                {details.albumType} · {details.year} · Track {details.trackNumber} of{' '}
                {details.totalTracks}
            </span>
            <span className='truncate text-sm text-foreground'>{details.album}</span>
            <span className='flex min-w-0 items-center gap-3 text-xs text-muted-foreground'>
                <span className='tabular-nums'>{formatDuration(details.durationMs)}</span>
                <span className='flex items-center gap-1.5'>
                    <span className='h-0.5 w-10 overflow-hidden rounded-full bg-(--color-border-subtle)'>
                        <i
                            className='block h-full bg-foreground/60'
                            style={{ width: `${details.popularity}%` }}
                        />
                    </span>
                    <span className='tabular-nums'>{details.popularity}</span>
                </span>
                <span className='truncate font-mono text-[10px] uppercase'>
                    {details.playedAt ? `Played ${formatMoment(details.playedAt)}` : 'Playing now'}{' '}
                    · committed {formatMoment(commit.committedAt)}
                </span>
            </span>
        </>
    )
}
