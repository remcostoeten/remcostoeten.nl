'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { useInView } from '@/core/hooks/use-in-view'
import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { easeOutQuint } from '@/core/utils/easing'

import type { ToolSwapPair } from '../data/stack-data'

type Props = {
    swaps: readonly ToolSwapPair[]
}

const INTERVAL_MS = 5000
const exitFrames: Keyframe[] = [
    { opacity: 1, transform: 'none', filter: 'blur(0)' },
    { opacity: 0, transform: 'translateY(-6px)', filter: 'blur(3px)' }
]
const enterFrames: Keyframe[] = [
    { opacity: 0, transform: 'translateY(6px)', filter: 'blur(3px)' },
    { opacity: 1, transform: 'none', filter: 'blur(0)' }
]

export function ToolSwap({ swaps }: Props) {
    const leadRef = useRef<HTMLParagraphElement>(null)
    const toolRef = useRef<HTMLSpanElement>(null)
    const placeRef = useRef<HTMLSpanElement>(null)
    const entering = useRef(false)
    const [index, setIndex] = useState(0)
    const [held, setHeld] = useState(false)
    const visible = useInView(leadRef)
    const still = useReducedMotion()
    const [tool, place] = swaps[index]

    useEffect(() => {
        if (!visible || still || held) return
        const timer = setInterval(() => {
            const toolNode = toolRef.current
            const placeNode = placeRef.current
            if (!toolNode || !placeNode) return
            toolNode.animate(exitFrames, { duration: 160, easing: easeOutQuint, fill: 'forwards' })
            const exit = placeNode.animate(exitFrames, {
                duration: 160,
                delay: 50,
                easing: easeOutQuint,
                fill: 'forwards'
            })
            exit.onfinish = () => {
                entering.current = true
                setIndex((current) => (current + 1) % swaps.length)
            }
        }, INTERVAL_MS)
        return () => clearInterval(timer)
    }, [visible, still, held, swaps.length])

    useLayoutEffect(() => {
        if (!entering.current) return
        entering.current = false
        toolRef.current?.animate(enterFrames, {
            duration: 280,
            easing: easeOutQuint,
            fill: 'forwards'
        })
        placeRef.current?.animate(enterFrames, {
            duration: 280,
            delay: 60,
            easing: easeOutQuint,
            fill: 'forwards'
        })
    }, [index])

    return (
        <p
            aria-live='off'
            className='ts-lead'
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            ref={leadRef}
        >
            The tool changes, how I work doesn't. Right now it's{' '}
            <span className='ts-swap' ref={toolRef}>
                {tool}
            </span>{' '}
            for{' '}
            <span className='ts-swap' ref={placeRef}>
                {place}
            </span>
            .
        </p>
    )
}
