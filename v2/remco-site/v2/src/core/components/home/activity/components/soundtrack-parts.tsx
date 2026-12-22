'use client'

import Image from 'next/image'
import { Fragment, type ReactNode } from 'react'

import { cn } from '@/core/utils/cn'
import type { SoundtrackEntry, Track } from '@/types/semantics'

import { activityPhrase, activitySubject } from '../utils/activity-phrase'
import { formatAgo, formatDuration, formatMoment, trackHref } from '../utils/soundtrack'

type DiscProps = {
    image: string
    size: number
    spinning: boolean
}

export function Disc({ image, size, spinning }: DiscProps) {
    const label = Math.round(size * 0.4)
    return (
        <span
            className='relative grid shrink-0 animate-[ac-spin_3.6s_linear_infinite] place-items-center rounded-full bg-[repeating-radial-gradient(circle,#0b0b0b_0_1.5px,#1b1b1b_1.5px_3px)] shadow-[0_0_0_1px_#000] motion-reduce:animate-none'
            style={{
                width: size,
                height: size,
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

type SwapProps = {
    peek: boolean
    main: ReactNode
    alt: ReactNode
}

export function Swap({ peek, main, alt }: SwapProps) {
    return (
        <span className='grid w-full min-w-0 sm:w-auto sm:flex-1'>
            <span
                className={cn(
                    'col-start-1 row-start-1 grid min-w-0 content-center gap-1 transition-[opacity,transform] duration-200 ease-out',
                    peek && 'pointer-events-none opacity-0 motion-safe:-translate-y-1'
                )}
            >
                {main}
            </span>
            {alt && (
                <span
                    aria-hidden={!peek}
                    className={cn(
                        'col-start-1 row-start-1 grid min-w-0 content-center gap-1 transition-[opacity,transform] duration-200 ease-out',
                        !peek && 'pointer-events-none opacity-0 motion-safe:translate-y-1'
                    )}
                >
                    {alt}
                </span>
            )}
        </span>
    )
}

const happened = { commit: 'committed', release: 'released', issue: 'opened', pull: 'opened' }

// Matches the pull request number GitHub adds to a squashed commit, such as " (#12)".
const pullNumberPattern = /\s*\(#\d+\)$/

const linkClass =
    'text-foreground decoration-foreground/40 underline-offset-3 outline-none hover:underline focus-visible:underline'

function Artists({ track }: { track: Track }) {
    if (!track.artists) return <span className='text-foreground'>{track.artist}</span>
    return track.artists.map((artist, position) => (
        <Fragment key={artist.id}>
            {position > 0 && ', '}
            <a
                className={linkClass}
                data-note={artist.id}
                href={`https://open.spotify.com/artist/${artist.id}`}
                rel='noopener'
                target='_blank'
            >
                {artist.name}
            </a>
        </Fragment>
    ))
}

type FlowLinesProps = {
    entries: readonly SoundtrackEntry[]
    index: number
    now: number | null
}

export function FlowLines({ entries, index, now }: FlowLinesProps) {
    return (
        <span className='block h-(--row) min-w-0 overflow-hidden [--row:93px] sm:pr-12 sm:[--row:80px]'>
            <span
                className='grid auto-rows-(--row) grid-cols-[minmax(0,1fr)] transition-transform duration-460 ease-(--ease-out-quint) motion-reduce:transition-none'
                style={{ transform: `translateY(calc(${-index} * var(--row)))` }}
            >
                {entries.map(({ activity, track }, row) => (
                    <span
                        className={cn(
                            'grid min-w-0 content-start transition-opacity duration-300 ease-out sm:content-center',
                            row !== index && 'opacity-0'
                        )}
                        inert={row !== index}
                        key={activity.id}
                    >
                        <span className='line-clamp-3 font-(family-name:--font-reckless) text-lg leading-[23px] font-light tracking-[-0.01em] text-pretty text-muted-foreground sm:line-clamp-2'>
                            {activityPhrase(activity)}{' '}
                            <a
                                className={linkClass}
                                data-note='repo'
                                href={activity.url.split('/').slice(0, 5).join('/')}
                                rel='noopener'
                                target='_blank'
                            >
                                {activity.repo}
                            </a>{' '}
                            whilst playing{' '}
                            <a
                                className={linkClass}
                                data-note='track'
                                href={trackHref(track)}
                                rel='noopener'
                                target='_blank'
                            >
                                {track.name}
                            </a>{' '}
                            by <Artists track={track} />
                        </span>
                        <span className='mt-1 flex min-w-0 text-[13px] leading-5 whitespace-nowrap'>
                            <a
                                className='min-w-0 overflow-hidden mask-r-from-[calc(100%-1rem)] pr-4 text-foreground/60 transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground'
                                data-note='activity'
                                href={activity.url}
                                rel='noopener'
                                target='_blank'
                            >
                                {activitySubject(activity).replace(pullNumberPattern, '')}
                            </a>
                            <time
                                className='shrink-0 text-foreground/50 tabular-nums'
                                dateTime={activity.happenedAt}
                            >
                                {now === null
                                    ? formatMoment(activity.happenedAt)
                                    : formatAgo(activity.happenedAt, now)}
                            </time>
                        </span>
                    </span>
                ))}
            </span>
        </span>
    )
}

export function DetailLines({ entry }: { entry: SoundtrackEntry }) {
    const { activity, track } = entry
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
                    · {happened[activity.kind]} {formatMoment(activity.happenedAt)}
                </span>
            </span>
        </>
    )
}
