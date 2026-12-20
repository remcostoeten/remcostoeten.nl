'use client'

import Image from 'next/image'
import { useRef } from 'react'

import { useInView } from '@/core/hooks/use-in-view'
import type { Track } from '@/types/semantics'

type Props = {
    tracks: readonly Track[]
    playing: boolean
    recent: boolean
}

function trackUrl(track: Track) {
    return (
        track.url ??
        `https://open.spotify.com/search/${encodeURIComponent(`${track.artist} ${track.name}`)}`
    )
}

function leadLabel(playing: boolean, recent: boolean) {
    if (playing) return 'Now playing'
    return recent ? 'Last played' : 'On repeat'
}

export function ListeningCard({ tracks, playing, recent }: Props) {
    const ref = useRef<HTMLElement>(null)
    const inView = useInView(ref)
    const [lead, ...rest] = tracks
    const more = rest.slice(0, 6)

    return (
        <article
            ref={ref}
            className='group ac-listen ps-card mt-3'
            data-paused={inView && playing ? undefined : ''}
        >
            <i className='ps-marks' aria-hidden='true' />
            <div className='ps-card-in flex flex-col gap-3 p-3 sm:flex-row sm:items-center'>
                <a
                    className='group/lead flex min-w-0 flex-1 items-center gap-3 outline-none'
                    href={trackUrl(lead)}
                    rel='noopener'
                    target='_blank'
                >
                    <Image
                        alt=''
                        className='size-14 shrink-0 rounded-[3px] bg-(--color-card-bg) object-cover'
                        height={56}
                        loading='lazy'
                        sizes='56px'
                        src={lead.image}
                        width={56}
                    />
                    <span className='grid min-w-0 gap-0.5'>
                        <span className='flex items-center gap-2 font-mono text-[10px] text-muted-foreground uppercase'>
                            <span className='ac-eq' aria-hidden='true'>
                                <i />
                                <i />
                                <i />
                            </span>
                            {leadLabel(playing, recent)}
                        </span>
                        <span className='truncate text-sm text-foreground decoration-foreground/40 underline-offset-3 group-hover/lead:underline group-focus-visible/lead:underline'>
                            {lead.name}
                        </span>
                        <span className='truncate text-xs text-muted-foreground'>
                            {lead.artist}
                        </span>
                    </span>
                </a>
                <ul
                    className='flex shrink-0 gap-1.5'
                    aria-label={recent ? 'Recently played' : 'More on repeat'}
                >
                    {more.map((track) => (
                        <li key={track.name + track.artist}>
                            <a
                                aria-label={`${track.name} by ${track.artist}`}
                                className='block size-8 overflow-hidden rounded-[3px] bg-(--color-card-bg) opacity-60 transition-opacity duration-150 outline-none hover:opacity-100 focus-visible:opacity-100'
                                href={trackUrl(track)}
                                rel='noopener'
                                target='_blank'
                                title={`${track.name} · ${track.artist}`}
                            >
                                <Image
                                    alt=''
                                    className='size-full object-cover'
                                    height={32}
                                    loading='lazy'
                                    sizes='32px'
                                    src={track.image}
                                    width={32}
                                />
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </article>
    )
}
