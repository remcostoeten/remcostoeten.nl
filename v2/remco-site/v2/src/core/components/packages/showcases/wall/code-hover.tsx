'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { closeDelay, HoverCard, openDelay, type SymbolDoc } from './hover-card'

type Props = {
    docs: ReadonlyMap<string, SymbolDoc>
    as?: 'pre' | 'div'
    label?: string
    children: React.ReactNode
    className?: string
}

const toggleHeight = 44

function symbolAt(target: EventTarget) {
    return target instanceof Element ? target.closest<HTMLElement>('[data-symbol]') : null
}

/**
 * @name CodeHover
 * @description Code block that shows the signature and a short description of a symbol on hover, like an editor does. With the keyboard, the left and right arrows walk through the symbols and Escape closes the card.
 * @example
 * <CodeHover docs={symbolDocs.gpui}>{lines}</CodeHover>
 */
export function CodeHover({ docs, as: Tag = 'pre', label = 'Code', children, className }: Props) {
    const codeRef = useRef<HTMLElement>(null)
    const timerRef = useRef(0)
    const [token, setToken] = useState<HTMLElement | null>(null)
    const doc = docs.get(token?.dataset.symbol ?? '')

    useEffect(() => () => clearTimeout(timerRef.current), [])

    useLayoutEffect(() => {
        if (!token) return
        token.dataset.active = ''
        return () => {
            delete token.dataset.active
        }
    }, [token])

    function schedule(next: HTMLElement | null) {
        clearTimeout(timerRef.current)
        if (next === token) return
        if (next && token) setToken(next)
        else
            timerRef.current = window.setTimeout(
                () => setToken(next),
                next ? openDelay : closeDelay
            )
    }

    function step(direction: 1 | -1) {
        const cutOff = codeRef.current?.closest('[data-cut]')?.getBoundingClientRect().bottom
        const symbols = [
            ...(codeRef.current?.querySelectorAll<HTMLElement>('[data-symbol]') ?? [])
        ].filter(
            (symbol) => !cutOff || symbol.getBoundingClientRect().bottom < cutOff - toggleHeight
        )
        const current = token ? symbols.indexOf(token) : -1
        const next = token ? current + direction : 0
        const symbol = symbols.at(next % symbols.length)
        symbol?.scrollIntoView({ behavior: 'instant', block: 'nearest' })
        setToken(symbol ?? null)
    }

    return (
        <>
            <Tag
                aria-label={`${label}. Use the left and right arrow keys to look up each part.`}
                className={className}
                onBlur={() => setToken(null)}
                onFocus={(event) => {
                    if (event.currentTarget.matches(':focus-visible')) step(1)
                }}
                onKeyDown={(event) => {
                    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                        event.preventDefault()
                        step(event.key === 'ArrowRight' ? 1 : -1)
                    }
                }}
                onPointerLeave={() => schedule(null)}
                onPointerOver={(event) => {
                    if (event.pointerType !== 'touch') schedule(symbolAt(event.target))
                }}
                ref={(element: HTMLElement | null) => {
                    codeRef.current = element
                }}
                role='group'
                tabIndex={0}
            >
                {children}
            </Tag>
            <HoverCard
                anchor={token}
                doc={doc}
                onClose={() => setToken(null)}
                onEnter={() => clearTimeout(timerRef.current)}
                onLeave={() => schedule(null)}
                role='status'
            />
        </>
    )
}
