'use client'

import { useEffect, useRef, useState } from 'react'

import { prefersReducedMotion } from '@/core/components/packages/empty-state/illustration-motion'
import { cn } from '@/core/utils/cn'

export type WallDocs = {
    id: string
    label: string
}

type Props = {
    docs: WallDocs
    gridRef: React.RefObject<HTMLDivElement | null>
    openId: string | null
}

const revealedPx = 160
const toggleHeight = 64

function tilesBelow(grid: HTMLElement) {
    const row = grid.querySelector<HTMLElement>(':scope > [data-state="open"]')
    if (!row) return []
    return [...grid.querySelectorAll<HTMLElement>(':scope > [id]')]
        .filter((tile) => tile.offsetTop > row.offsetTop)
        .toSorted((a, b) => a.offsetTop - b.offsetTop)
}

export function MoreBelow({ docs, gridRef, openId }: Props) {
    const [count, setCount] = useState(0)
    const [hidden, setHidden] = useState(true)
    const [atEnd, setAtEnd] = useState(true)
    const endRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const grid = gridRef.current
        if (!grid || !openId) {
            setHidden(true)
            return
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                const edge = entry.rootBounds?.bottom ?? innerHeight
                setHidden(entry.isIntersecting || entry.boundingClientRect.top < edge)
            },
            { rootMargin: `0px 0px -${revealedPx}px` }
        )
        const resize = new ResizeObserver(() => {
            const tiles = tilesBelow(grid)
            observer.disconnect()
            if (tiles.length === 0) {
                setHidden(true)
                return
            }
            const collapsed = [
                ...grid.querySelectorAll<HTMLElement>(':scope > [data-more]')
            ].filter((tile) => !tile.offsetParent)
            setCount(tiles.length + collapsed.length)
            observer.observe(tiles[0])
        })
        resize.observe(grid)
        return () => {
            resize.disconnect()
            observer.disconnect()
        }
    }, [gridRef, openId])

    useEffect(() => {
        if (!endRef.current) return
        const observer = new IntersectionObserver(
            ([entry]) => {
                const edge = entry.rootBounds?.bottom ?? innerHeight
                setAtEnd(entry.isIntersecting || entry.boundingClientRect.top < edge)
            },
            { rootMargin: `0px 0px ${toggleHeight}px` }
        )
        observer.observe(endRef.current)
        return () => observer.disconnect()
    }, [])

    function showNext() {
        const behavior = prefersReducedMotion() ? 'instant' : 'smooth'
        if (hidden) document.getElementById(docs.id)?.scrollIntoView({ behavior })
        else if (gridRef.current)
            tilesBelow(gridRef.current)[0]?.scrollIntoView({ behavior, block: 'center' })
    }

    return (
        <>
            <div ref={endRef} />
            <div className='pointer-events-none sticky bottom-0 z-10 h-0' inert={atEnd}>
                <button
                    className={cn(
                        'pointer-events-auto absolute right-2 bottom-1.5 flex h-8 cursor-pointer items-center gap-2 rounded-sm bg-[color-mix(in_srgb,var(--foreground)_14%,var(--color-page-bg))] px-3 font-mono text-[11px] text-foreground transition-[background-color,opacity,translate] duration-200 ease-out outline-none hover:bg-[color-mix(in_srgb,var(--foreground)_22%,var(--color-page-bg))] focus-visible:bg-[color-mix(in_srgb,var(--foreground)_22%,var(--color-page-bg))]',
                        atEnd && 'pointer-events-none translate-y-2 opacity-0'
                    )}
                    onClick={showNext}
                    type='button'
                >
                    {hidden ? docs.label : `${count} more below`}
                    <span aria-hidden='true'>↓</span>
                </button>
            </div>
        </>
    )
}
