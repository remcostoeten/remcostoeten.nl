'use client'

import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { EmptyState as EmptyStateView } from '@/core/components/packages/empty-state/empty-state'
import type { EmptyState, EmptyStateName } from '@/core/components/packages/empty-state/types'
import { useInView } from '@/core/hooks/use-in-view'
import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { easeOutQuint } from '@/core/utils/easing'
import { noop } from '@/core/utils/noop'

type Props = {
    first: EmptyState
    load: () => Promise<readonly EmptyState[]>
    label: (index: number, name: EmptyStateName) => string
    offset?: number
}

const artSelector = 'section > div > div:first-child'

const interval = 4200

function decorate(node: HTMLElement) {
    const section = node.querySelector('section')
    if (section) section.dataset.loop = 'spread'
    node.querySelector(artSelector)?.firstElementChild?.animate(
        [
            { transform: 'perspective(500px) rotateX(6deg) rotateY(-9deg)' },
            { transform: 'perspective(500px) rotateX(-4deg) rotateY(9deg)' }
        ],
        { duration: 5200, easing: 'ease-in-out', iterations: Infinity, direction: 'alternate' }
    )
}

function enter(node: HTMLElement) {
    const art = node.querySelector(artSelector)
    const text = node.querySelector('section > div > div:nth-child(2)')
    const parts = [
        art,
        ...(text ? text.children : []),
        ...node.querySelectorAll('section > div > div:nth-child(n+3)')
    ].filter((part) => part !== null)
    parts.forEach((part, index) =>
        part.animate(
            index === 0
                ? [
                      { opacity: 0, transform: 'scale(0.9) translateY(8px)', filter: 'blur(4px)' },
                      { opacity: 1, transform: 'none', filter: 'blur(0)' }
                  ]
                : [
                      { opacity: 0, transform: 'translateY(6px)', filter: 'blur(2px)' },
                      { opacity: 1, transform: 'none', filter: 'blur(0)' }
                  ],
            {
                duration: index === 0 ? 520 : 380,
                delay: index === 0 ? 0 : 120 + index * 70,
                easing: easeOutQuint,
                fill: 'backwards'
            }
        )
    )
}

export function EmptyStateCycle({ first, load, label, offset = 0 }: Props) {
    const stageRef = useRef<HTMLDivElement>(null)
    const viewRef = useRef<HTMLDivElement>(null)
    const indexRef = useRef(0)
    const decoratedRef = useRef(false)
    const inView = useInView(stageRef, { threshold: 0.2 })
    const still = useReducedMotion()
    const [index, setIndex] = useState(0)
    const [state, setState] = useState<EmptyState>(first)

    useEffect(() => {
        const node = viewRef.current
        if (!node || !inView || still) return
        let cancelled = false
        let fade: Animation | null = null
        void load()

        if (decoratedRef.current)
            node.getAnimations({ subtree: true }).forEach((animation) => animation.play())
        else {
            decorate(node)
            decoratedRef.current = true
        }

        async function next() {
            if (!node) return
            fade = node.animate(
                [
                    { opacity: 1, transform: 'none', filter: 'blur(0)' },
                    { opacity: 0, transform: 'translateY(-4px)', filter: 'blur(2px)' }
                ],
                { duration: 150, easing: easeOutQuint, fill: 'forwards' }
            )
            await fade.finished.catch(noop)
            if (cancelled) return
            const states = await load()
            if (cancelled) return
            indexRef.current = (indexRef.current + 1) % states.length
            const upcoming = states[indexRef.current]
            flushSync(() => {
                setIndex(indexRef.current)
                setState(upcoming)
            })
            decorate(node)
            node.getAnimations().forEach((animation) => animation.cancel())
            enter(node)
        }

        function tick() {
            void next()
            timer = setTimeout(tick, interval)
        }

        let timer = setTimeout(tick, interval + offset)
        return () => {
            cancelled = true
            clearTimeout(timer)
            fade?.cancel()
            node.getAnimations({ subtree: true }).forEach((animation) => animation.pause())
        }
    }, [inView, load, offset, still])

    return (
        <div
            ref={stageRef}
            className='rs-stage'
            data-live={inView ? '' : undefined}
            aria-hidden='true'
        >
            <span className='rs-tag'>{label(index, state.name)}</span>
            <div ref={viewRef} className='es' inert>
                <EmptyStateView
                    key={state.name}
                    title={state.title}
                    description={state.description}
                    illustration={<state.Illustration />}
                    headingLevel='p'
                    loop={inView && !still}
                />
            </div>
        </div>
    )
}
