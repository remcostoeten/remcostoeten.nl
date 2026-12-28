'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { cn } from '@/core/utils/cn'

import { closeDelay, HoverCard, openDelay, type SymbolDoc } from './hover-card'

type Props = {
    href: string
    doc: SymbolDoc
    children: React.ReactNode
}

/**
 * @name TermLink
 * @description External link that explains its word in a hover card, on pointer hover and on keyboard focus.
 * @example
 * <TermLink doc={terms.zed} href="https://zed.dev">Zed</TermLink>
 */
export function TermLink({ href, doc, children }: Props) {
    const id = useId()
    const timerRef = useRef(0)
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)

    useEffect(() => () => clearTimeout(timerRef.current), [])

    function schedule(next: HTMLElement | null) {
        clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => setAnchor(next), next ? openDelay : closeDelay)
    }

    function close() {
        clearTimeout(timerRef.current)
        setAnchor(null)
    }

    return (
        <>
            <a
                aria-describedby={id}
                className={cn(
                    '-mx-0.5 rounded-[3px] px-0.5 text-foreground underline decoration-foreground/60 decoration-dotted decoration-2 underline-offset-4 transition-colors duration-150 ease-out outline-none hover:decoration-foreground focus-visible:decoration-foreground',
                    anchor && 'bg-foreground/12'
                )}
                href={href}
                onBlur={close}
                onFocus={(event) => {
                    if (event.currentTarget.matches(':focus-visible'))
                        setAnchor(event.currentTarget)
                }}
                onPointerEnter={(event) => {
                    if (event.pointerType !== 'touch') schedule(event.currentTarget)
                }}
                onPointerLeave={() => schedule(null)}
                rel='noopener'
                target='_blank'
            >
                {children}
            </a>
            <HoverCard
                anchor={anchor}
                doc={doc}
                id={id}
                onClose={close}
                onEnter={() => clearTimeout(timerRef.current)}
                onLeave={() => schedule(null)}
                role='tooltip'
            />
        </>
    )
}
