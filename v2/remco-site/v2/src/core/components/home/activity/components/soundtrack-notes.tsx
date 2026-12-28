'use client'

import { type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { usePointerNear } from '@/core/hooks/use-pointer-near'
import type { ActivityInfo, SoundtrackEntry, TrackInfo } from '@/types/semantics'

import { loadActivityInfo, loadTrackInfo } from '../utils/note-info'
import { ArtistNote, ActivityNote, RepoNote, TrackNote } from './soundtrack-note-cards'

const loadDistance = 160
const openDelay = 140
const switchDelay = 40
const closeDelay = 160
const gap = 10
const edge = 12
const cardId = 'soundtrack-note'

function hoveredLine(anchor: HTMLElement, pointerY: number | null) {
    const lines = [...anchor.getClientRects()]
    const hovered =
        pointerY !== null && lines.find(({ bottom, top }) => pointerY >= top && pointerY <= bottom)
    return hovered || lines[0]
}

function prefersAbove(anchor: HTMLElement, line: DOMRect) {
    const sentence = anchor.parentElement
    if (!sentence || anchor.dataset.note === 'activity') return false
    return line.top - sentence.getBoundingClientRect().top < line.height / 2
}

function place(note: HTMLElement, anchor: HTMLElement, pointerY: number | null) {
    const line = hoveredLine(anchor, pointerY)
    if (!line) return
    const { clientHeight, clientWidth } = document.documentElement
    const { offsetHeight: height, offsetWidth: width } = note
    const center = line.left + line.width / 2
    const x = Math.round(Math.max(edge, Math.min(center - width / 2, clientWidth - width - edge)))
    const roomAbove = line.top - height - gap >= edge
    const roomBelow = line.bottom + height + gap <= clientHeight - edge
    const above = prefersAbove(anchor, line) ? roomAbove || !roomBelow : roomAbove && !roomBelow
    const tip = Math.round(center - x)
    note.dataset.side = above ? 'top' : 'bottom'
    note.style.translate = `${x}px`
    note.style.bottom = above ? `${Math.round(clientHeight - line.top + gap)}px` : 'auto'
    note.style.top = above ? 'auto' : `${Math.round(line.bottom + gap)}px`
    note.style.transformOrigin = `${tip}px ${above ? '100%' : '0%'}`
    note.style.setProperty('--tip', `${tip}px`)
}

function useAnchor(cardRef: RefObject<HTMLElement | null>, entryKey: string) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)
    const pointerY = useRef<number | null>(null)

    useEffect(() => {
        const node = cardRef.current
        if (!node) return
        let timer: ReturnType<typeof setTimeout> | undefined
        let current: HTMLElement | null = null
        let shown: HTMLElement | null = null

        function show(next: HTMLElement | null, delay: number) {
            if (next === current) return
            current = next
            clearTimeout(timer)
            timer = setTimeout(() => {
                shown = next
                setAnchor(next)
            }, delay)
        }
        function noteOf(target: EventTarget | null) {
            return target instanceof Element ? target.closest<HTMLElement>('[data-note]') : null
        }
        function onOver(event: PointerEvent) {
            if (event.pointerType === 'touch') return
            if (event.target instanceof Element && event.target.closest('[role="tooltip"]')) {
                clearTimeout(timer)
                current = shown
                return
            }
            pointerY.current = event.clientY
            const next = noteOf(event.target)
            show(next, next ? (shown ? switchDelay : openDelay) : closeDelay)
        }
        function onFocus(event: FocusEvent) {
            const next = noteOf(event.target)
            if (!next?.matches(':focus-visible')) return
            pointerY.current = null
            show(next, 0)
        }
        function close() {
            show(null, 0)
        }
        function leave() {
            show(null, closeDelay)
        }
        function onKey(event: KeyboardEvent) {
            if (event.key === 'Escape') close()
        }

        node.addEventListener('pointerover', onOver)
        node.addEventListener('pointerleave', leave)
        node.addEventListener('focusin', onFocus)
        node.addEventListener('focusout', close)
        addEventListener('keydown', onKey)
        addEventListener('scroll', close, { passive: true })
        return () => {
            clearTimeout(timer)
            setAnchor(null)
            node.removeEventListener('pointerover', onOver)
            node.removeEventListener('pointerleave', leave)
            node.removeEventListener('focusin', onFocus)
            node.removeEventListener('focusout', close)
            removeEventListener('keydown', onKey)
            removeEventListener('scroll', close)
        }
    }, [cardRef, entryKey])

    return { anchor, pointerY }
}

function useInfo<T>(
    key: string | undefined,
    wanted: boolean,
    load: (key: string) => Promise<T | null>
) {
    const [loaded, setLoaded] = useState<{ key: string; info: T } | null>(null)

    useEffect(() => {
        if (!key || !wanted) return
        let cancelled = false
        void load(key).then((info) => {
            if (info && !cancelled) setLoaded({ key, info })
        })
        return () => {
            cancelled = true
        }
    }, [key, wanted, load])

    return loaded?.key === key ? (loaded?.info ?? null) : null
}

function noteContent(
    name: string | undefined,
    { activity, track }: SoundtrackEntry,
    trackInfo: TrackInfo | null,
    activityInfo: ActivityInfo | null,
    now: number | null
): ReactNode {
    if (name === 'activity') return <ActivityNote activity={activity} info={activityInfo} />
    if (name === 'repo') {
        if (!activityInfo?.repo || now === null) return null
        return <RepoNote name={activity.repo} now={now} repo={activityInfo.repo} />
    }
    if (name === 'track')
        return track.details && <TrackNote album={trackInfo?.album ?? null} track={track} />
    const artist = trackInfo?.artists.find((item) => item.id === name)
    return artist && <ArtistNote artist={artist} />
}

type Props = {
    cardRef: RefObject<HTMLElement | null>
    entry: SoundtrackEntry
    active: boolean
    now: number | null
}

export function SoundtrackNotes({ cardRef, entry, active, now }: Props) {
    const ref = useRef<HTMLSpanElement>(null)
    const { activity, track } = entry
    const near = usePointerNear(cardRef, { active, distance: loadDistance })
    const { anchor, pointerY } = useAnchor(cardRef, `${activity.id} ${track.id}`)
    const wanted = near || anchor !== null
    const trackInfo = useInfo(track.id, wanted, loadTrackInfo)
    const activityInfo = useInfo(activity.id, wanted, loadActivityInfo)
    const name = anchor?.dataset.note
    const content = anchor && noteContent(name, entry, trackInfo, activityInfo, now)
    const open = Boolean(content)

    useLayoutEffect(() => {
        const note = ref.current
        if (!note || !open) return
        note.showPopover()
        return () => note.hidePopover()
    }, [open])

    useLayoutEffect(() => {
        const note = ref.current
        const card = cardRef.current
        if (!note || !card || !anchor || !open) return
        function update() {
            if (note && anchor) place(note, anchor, pointerY.current)
        }
        update()
        anchor.setAttribute('aria-describedby', cardId)
        card.addEventListener('transitionend', update)
        addEventListener('resize', update)
        return () => {
            anchor.removeAttribute('aria-describedby')
            card.removeEventListener('transitionend', update)
            removeEventListener('resize', update)
        }
    }, [anchor, cardRef, open, pointerY, trackInfo, activityInfo])

    return (
        <span
            className='group/note fixed inset-auto left-0 m-0 w-max max-w-[min(22rem,calc(100vw-24px))] overflow-visible bg-transparent p-0 text-left transition-[opacity,scale,translate] duration-200 ease-(--ease-out-quint) motion-reduce:transition-none starting:open:scale-97 starting:open:opacity-0'
            id={cardId}
            popover='manual'
            ref={ref}
            role='tooltip'
        >
            <span className='ps-card block shadow-[0_12px_32px_-12px_#0009]'>
                <i aria-hidden='true' className='ps-marks' />
                <i
                    aria-hidden='true'
                    className='absolute left-(--tip) h-2 w-px bg-foreground/60 group-data-[side=bottom]/note:bottom-full group-data-[side=top]/note:top-full'
                />
                <span className='ps-card-in isolate block overflow-hidden'>
                    <span className='block animate-[ac-fade_180ms_ease-out]' key={name}>
                        {content}
                    </span>
                </span>
            </span>
        </span>
    )
}
