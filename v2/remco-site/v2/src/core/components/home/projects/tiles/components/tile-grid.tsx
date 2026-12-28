'use client'

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { easeDrawer } from '@/core/utils/easing'

export type TileItem = {
    slug: string
    title: string
    tile: ReactNode
    panel: ReactNode
}

type Props = {
    items: readonly TileItem[]
}

type Snapshot = {
    rects: Map<HTMLElement, DOMRect>
    offsets: Map<HTMLElement, number>
    anchor: HTMLElement
}

const DURATION = 480
const RUN_RATIO = 0.35
const PART_SELECTOR = '[data-tile-art], [data-tile-caption]'
const TOP_MARGIN = 48
const BOTTOM_MARGIN = 16
const SETTLE_MS = 100

// Restyling the art to pause it takes about 30 ms, so scrolling stops the clocks of its animations instead.
function freezeArt(grid: HTMLElement | null) {
    const art = grid?.querySelectorAll('article[data-run] [data-tile-art]') ?? []
    const animations = [...art]
        .flatMap((node) => node.getAnimations({ subtree: true }))
        .filter((animation) => animation instanceof CSSAnimation)
    for (const animation of animations) animation.playbackRate = 0
    return animations
}

function measure(grid: HTMLElement) {
    const rects = new Map<HTMLElement, DOMRect>()
    const offsets = new Map<HTMLElement, number>()
    for (const tile of grid.querySelectorAll<HTMLElement>(':scope > article')) {
        const rect = tile.getBoundingClientRect()
        rects.set(tile, rect)
        for (const part of tile.querySelectorAll<HTMLElement>(PART_SELECTOR)) {
            offsets.set(part, part.getBoundingClientRect().top - rect.top)
        }
    }
    return { rects, offsets }
}

function revealDistance(rect: DOMRect) {
    const room = innerHeight - TOP_MARGIN - BOTTOM_MARGIN
    if (rect.top < TOP_MARGIN || rect.height > room) return rect.top - TOP_MARGIN
    if (rect.bottom > innerHeight - BOTTOM_MARGIN) return rect.bottom - innerHeight + BOTTOM_MARGIN
    return 0
}

function scrollToOpened(grid: HTMLElement, rects: Map<HTMLElement, DOMRect>, instant: boolean) {
    const opened = grid.querySelector<HTMLElement>(':scope > article[data-open]')
    const target = opened ? rects.get(opened) : undefined
    const distance = target ? revealDistance(target) : 0
    if (Math.abs(distance) < 1) return
    scrollBy({ top: distance, behavior: instant ? 'instant' : 'smooth' })
}

export function TileGrid({ items }: Props) {
    const [open, setOpen] = useState(items[0]?.slug ?? '')
    const gridRef = useRef<HTMLDivElement>(null)
    const before = useRef<Snapshot | null>(null)
    const running = useRef<Animation[]>([])
    const panelRef = useRef<HTMLDivElement>(null)
    const focusPanel = useRef(false)
    const still = useReducedMotion()

    useEffect(() => {
        if (!focusPanel.current) return
        focusPanel.current = false
        panelRef.current?.focus({ preventScroll: true })
    }, [open])

    useEffect(() => {
        const grid = gridRef.current
        if (!grid) return
        const waiting = new Map<Element, IntersectionObserverEntry>()
        let frozen: Animation[] = []
        let timer = 0

        function settle() {
            timer = 0
            for (const [tile, entry] of waiting) {
                tile.toggleAttribute('data-near', entry.isIntersecting)
                tile.toggleAttribute('data-run', entry.intersectionRatio >= RUN_RATIO)
            }
            waiting.clear()
            for (const animation of frozen) animation.playbackRate = 1
            frozen = []
        }

        function onScroll() {
            if (!timer) frozen = freezeArt(gridRef.current)
            clearTimeout(timer)
            timer = window.setTimeout(settle, SETTLE_MS)
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) waiting.set(entry.target, entry)
                if (!timer) settle()
            },
            { threshold: [0, RUN_RATIO] }
        )
        for (const tile of grid.querySelectorAll('article')) observer.observe(tile)
        const visibility = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) addEventListener('scroll', onScroll, { passive: true })
            else removeEventListener('scroll', onScroll)
        })
        visibility.observe(grid)
        return () => {
            observer.disconnect()
            visibility.disconnect()
            removeEventListener('scroll', onScroll)
            clearTimeout(timer)
        }
    }, [])

    useLayoutEffect(() => {
        const grid = gridRef.current
        const snapshot = before.current
        if (!grid || !snapshot) return
        before.current = null

        const anchorTop = snapshot.rects.get(snapshot.anchor)?.top ?? 0
        const shift = snapshot.anchor.getBoundingClientRect().top - anchorTop
        if (Math.abs(shift) >= 1) scrollBy({ top: shift, behavior: 'instant' })
        if (still) {
            scrollToOpened(grid, measure(grid).rects, true)
            return
        }

        const { rects, offsets } = measure(grid)
        for (const [tile, after] of rects) {
            const from = snapshot.rects.get(tile)
            if (!from) continue
            const x = from.left - after.left
            const y = from.top - after.top
            const right = Math.max(0, after.width - from.width)
            const bottom = Math.max(0, after.height - from.height)
            if (right > 1 || bottom > 1) {
                tile.style.zIndex = '1'
                const reveal = tile.animate(
                    {
                        translate: [`${x}px ${y}px`, '0 0'],
                        clipPath: [`inset(0 ${right}px ${bottom}px 0)`, 'inset(0 0 0 0)']
                    },
                    { duration: DURATION, easing: easeDrawer }
                )
                reveal.finished.then(
                    () => (tile.style.zIndex = ''),
                    () => (tile.style.zIndex = '')
                )
                running.current.push(reveal)
                if (bottom > 1) {
                    for (const part of tile.querySelectorAll<HTMLElement>(PART_SELECTOR)) {
                        const fromOffset = snapshot.offsets.get(part)
                        const afterOffset = offsets.get(part)
                        if (fromOffset === undefined || afterOffset === undefined) continue
                        const dy = fromOffset - afterOffset
                        if (Math.abs(dy) >= 0.5) {
                            running.current.push(
                                part.animate(
                                    { translate: [`0 ${dy}px`, '0 0'] },
                                    { duration: DURATION, easing: easeDrawer }
                                )
                            )
                        }
                    }
                }
            } else if (Math.hypot(x, y) >= 0.5) {
                running.current.push(
                    tile.animate(
                        { translate: [`${x}px ${y}px`, '0 0'] },
                        { duration: DURATION, easing: easeDrawer }
                    )
                )
            }
        }

        scrollToOpened(grid, rects, false)
    }, [open, still])

    function choose(slug: string, anchor: HTMLElement | null) {
        const grid = gridRef.current
        if (!grid || !anchor || slug === open) return
        before.current = { ...measure(grid), anchor }
        for (const animation of running.current) animation.cancel()
        running.current = []
        focusPanel.current = true
        setOpen(slug)
    }

    return (
        <div
            className='@container grid grid-flow-row-dense grid-cols-2 gap-px max-sm:grid-cols-1'
            ref={gridRef}
        >
            {items.map((item) => {
                const isOpen = open === item.slug
                return (
                    <article
                        className={`group/object relative flex min-w-0 overflow-hidden bg-(--color-page-bg) shadow-[0_0_0_1px_var(--color-border-subtle)] [--tile-accent:oklch(0.64_0.19_45)] max-sm:flex-col dark:[--tile-accent:oklch(0.72_0.17_52)] ${isOpen ? 'col-span-2 max-sm:col-span-1' : ''}`}
                        data-open={isOpen ? '' : undefined}
                        key={item.slug}
                    >
                        <div className='relative flex w-[50cqw] min-w-0 shrink-0 flex-col px-6 pb-6 max-sm:w-auto [&:has(>button:focus-visible)_h3]:text-(--tile-accent)'>
                            {item.tile}
                            {isOpen ? null : (
                                <button
                                    aria-label={`More about ${item.title}`}
                                    className='absolute inset-0 cursor-pointer outline-none focus-visible:bg-foreground/6'
                                    onClick={(event) =>
                                        choose(item.slug, event.currentTarget.closest('article'))
                                    }
                                    type='button'
                                />
                            )}
                        </div>
                        {isOpen ? (
                            <div
                                aria-label={item.title}
                                className='relative min-w-0 grow border-l border-(--color-border-subtle) outline-none focus-visible:border-(--tile-accent) max-sm:border-t max-sm:border-l-0'
                                ref={panelRef}
                                role='region'
                                tabIndex={-1}
                            >
                                <div
                                    className='h-full starting:opacity-0 motion-safe:starting:-translate-x-6'
                                    style={{
                                        transition: `opacity 320ms ease-out 120ms, translate ${DURATION}ms ${easeDrawer} 40ms`
                                    }}
                                >
                                    {item.panel}
                                </div>
                            </div>
                        ) : null}
                    </article>
                )
            })}
        </div>
    )
}
