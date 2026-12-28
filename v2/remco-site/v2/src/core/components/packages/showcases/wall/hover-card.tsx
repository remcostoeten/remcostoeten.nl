'use client'

import { useLayoutEffect, useRef } from 'react'

import { HighlightedLine } from '@/core/components/packages/code/highlight'

export type SymbolDoc = {
    signature: string
    text: string
}

type Props = {
    anchor: HTMLElement | null
    doc: SymbolDoc | undefined
    role: 'status' | 'tooltip'
    id?: string
    onClose: () => void
    onEnter: () => void
    onLeave: () => void
}

export const openDelay = 260
export const closeDelay = 90

const gap = 6
const edge = 12

function place(card: HTMLElement, anchor: HTMLElement) {
    const [line] = anchor.getClientRects()
    if (!line) return
    const left = Math.max(edge, Math.min(line.left - edge, innerWidth - card.offsetWidth - edge))
    const above = line.top - card.offsetHeight - gap
    card.style.left = `${left}px`
    card.style.top = `${above < edge ? line.bottom + gap : above}px`
}

/**
 * @name HoverCard
 * @description Card with a signature and a short description above a word, like the hover of an editor. It only holds inline elements, so it can sit inside a paragraph.
 * @example
 * <HoverCard anchor={anchor} doc={doc} onClose={() => setAnchor(null)} role="tooltip" />
 */
export function HoverCard({ anchor, doc, role, id, onClose, onEnter, onLeave }: Props) {
    const ref = useRef<HTMLSpanElement>(null)
    const closeRef = useRef(onClose)

    useLayoutEffect(() => {
        closeRef.current = onClose
    })

    useLayoutEffect(() => {
        const card = ref.current
        if (!anchor || !card) return
        function close() {
            closeRef.current()
        }
        function follow() {
            if (!anchor || !card) return
            const { top, bottom } = anchor.getBoundingClientRect()
            if (bottom < 0 || top > innerHeight) close()
            else place(card, anchor)
        }
        function dismiss(event: KeyboardEvent) {
            if (event.key !== 'Escape') return
            event.preventDefault()
            event.stopPropagation()
            close()
        }
        card.showPopover()
        place(card, anchor)
        addEventListener('keydown', dismiss, { capture: true })
        addEventListener('scroll', follow, { capture: true, passive: true })
        addEventListener('resize', close)
        return () => {
            card.hidePopover()
            removeEventListener('keydown', dismiss, { capture: true })
            removeEventListener('scroll', follow, { capture: true })
            removeEventListener('resize', close)
        }
    }, [anchor])

    return (
        <span
            className='fixed inset-auto m-0 w-max max-w-[min(26rem,calc(100vw-24px))] rounded-md border border-(--color-border-subtle) bg-(--color-card-bg) text-left font-mono text-[11px] leading-4.5 text-[hsl(var(--sh-faint))] shadow-lg transition-opacity duration-120 ease-out [font-variant-ligatures:none] starting:open:opacity-0'
            id={id}
            onPointerEnter={onEnter}
            onPointerLeave={onLeave}
            popover='manual'
            ref={ref}
            role={role}
        >
            {doc ? (
                <>
                    <code className='block px-3 py-2'>
                        {doc.signature.split('\n').map((line, index) => (
                            <span className='block whitespace-pre-wrap' key={`${index}-${line}`}>
                                <HighlightedLine line={line} />
                            </span>
                        ))}
                    </code>
                    <span className='block border-t border-(--color-border-subtle) px-3 py-2 font-sans text-xs leading-[1.5] text-muted-foreground'>
                        <span className='block max-w-80 text-pretty'>{doc.text}</span>
                    </span>
                </>
            ) : null}
        </span>
    )
}
