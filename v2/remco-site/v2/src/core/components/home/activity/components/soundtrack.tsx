'use client'

import Image from 'next/image'
import { type FocusEvent, useEffect, useRef, useState } from 'react'

import { useInView } from '@/core/hooks/use-in-view'
import { useNowPlaying } from '@/core/hooks/use-now-playing'
import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { cn } from '@/core/utils/cn'
import { easeOutQuint } from '@/core/utils/easing'
import type { SoundtrackEntry } from '@/types/semantics'

import { trackHref } from '../utils/soundtrack'
import { SoundtrackDither } from './soundtrack-dither'
import { SoundtrackNotes } from './soundtrack-notes'
import { DetailLines, Disc, FlowLines, Swap } from './soundtrack-parts'
import { SoundtrackRail } from './soundtrack-rail'

type Props = {
    entries: readonly SoundtrackEntry[]
}

function useMinute() {
    const [now, setNow] = useState<number | null>(null)
    useEffect(() => {
        setNow(Date.now())
        const timer = setInterval(() => setNow(Date.now()), 60_000)
        return () => clearInterval(timer)
    }, [])
    return now
}

export function Soundtrack({ entries: recent }: Props) {
    const ref = useRef<HTMLElement>(null)
    const recordRef = useRef<HTMLSpanElement>(null)
    const [index, setIndex] = useState(0)
    const [held, setHeld] = useState(false)
    const [peeking, setPeeking] = useState(false)
    const visible = useInView(ref, { threshold: 0.2 })
    const now = useMinute()
    const live = useNowPlaying(visible)
    const still = useReducedMotion()
    const entries = live
        ? recent.map((item, row) => (row === 0 ? { ...item, track: live.track } : item))
        : recent
    const onAir = index === 0 ? live : null
    const entry = entries[index]
    const { track } = entry
    const peek = peeking && track.details !== undefined

    function pick(next: number) {
        if (next === index) return
        const forward = (next - index + entries.length) % entries.length
        const direction = forward <= entries.length / 2 ? 1 : -1
        setIndex(next)
        if (still) return
        recordRef.current?.animate(
            [{ transform: `translateX(${direction * -28}px)` }, { transform: 'none' }],
            {
                duration: 420,
                easing: easeOutQuint
            }
        )
    }

    function onBlur(event: FocusEvent<HTMLElement>) {
        if (event.relatedTarget instanceof Node && ref.current?.contains(event.relatedTarget))
            return
        setHeld(false)
    }

    return (
        <article
            ref={ref}
            className='group ps-card mt-3'
            onBlur={onBlur}
            onFocus={() => setHeld(true)}
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => {
                if (!ref.current?.querySelector(':focus-visible')) setHeld(false)
            }}
        >
            <i className='ps-marks' aria-hidden='true' />
            <SoundtrackNotes active={visible} cardRef={ref} entry={entry} now={now} />
            <div className='ps-card-in relative isolate overflow-hidden'>
                <Image
                    alt=''
                    aria-hidden='true'
                    className='-z-10 scale-150 object-cover opacity-35 blur-3xl saturate-150'
                    fill
                    key={track.image}
                    sizes='160px'
                    src={track.image}
                    style={{ animation: 'ac-fade 700ms ease-out both' }}
                />
                <div className='absolute inset-x-0 top-0 bottom-7 -z-10'>
                    <SoundtrackDither image={track.image} />
                </div>
                <div className='flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5'>
                    <a
                        aria-label={`${track.name} by ${track.artist}`}
                        className='group/cover relative block h-20 w-32 shrink-0 outline-none'
                        href={trackHref(track)}
                        onBlur={() => setPeeking(false)}
                        onFocus={() => setPeeking(true)}
                        onPointerEnter={() => setPeeking(true)}
                        onPointerLeave={() => setPeeking(false)}
                        rel='noopener'
                        target='_blank'
                    >
                        <span ref={recordRef} className='absolute top-0 left-9'>
                            <span
                                className={cn(
                                    'block transition-transform duration-300 ease-out',
                                    peek && 'motion-safe:translate-x-4'
                                )}
                            >
                                <Disc image={track.image} size={80} spinning={visible} />
                            </span>
                        </span>
                        <Image
                            alt=''
                            className='relative size-20 rounded-[3px] object-cover shadow-[4px_0_16px_#000a] transition-[filter] group-focus-visible/cover:brightness-60'
                            height={80}
                            sizes='80px'
                            src={track.image}
                            width={80}
                        />
                    </a>
                    <Swap
                        alt={<DetailLines entry={entry} />}
                        main={<FlowLines entries={entries} index={index} now={now} />}
                        peek={peek}
                    />
                </div>
                <SoundtrackRail
                    count={entries.length}
                    index={index}
                    live={onAir}
                    onPick={pick}
                    running={visible && !held}
                />
            </div>
        </article>
    )
}
