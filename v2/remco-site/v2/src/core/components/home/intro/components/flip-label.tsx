'use client'

import { useEffect, useRef, useState } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'

type Props = {
    text: string
}

export function FlipLabel({ text }: Props) {
    const ref = useRef<HTMLSpanElement>(null)
    const [shown, setShown] = useState(text)
    const [flipped, setFlipped] = useState(false)
    const still = useReducedMotion()

    useEffect(() => {
        if (text === shown) return
        const node = ref.current
        if (!node || still) {
            setShown(text)
            return
        }
        const exit = node.animate(
            [
                { transform: 'none', opacity: 1 },
                { transform: 'rotateX(-90deg)', opacity: 0 }
            ],
            { duration: 140, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
        )
        exit.onfinish = () => {
            setFlipped(true)
            setShown(text)
        }
        return () => {
            exit.onfinish = null
            exit.cancel()
        }
    }, [text, shown, still])

    return (
        <>
            <span aria-hidden='true' className='inline-block' key={shown} ref={ref}>
                {flipped && !still
                    ? [...shown].map((char, index) => (
                          <span
                              className='flip-char'
                              key={index}
                              style={{ animationDelay: `${index * 14}ms` }}
                          >
                              {char === ' ' ? '\u00a0' : char}
                          </span>
                      ))
                    : shown}
            </span>
            <span aria-live='polite' className='sr-only'>
                {shown}
            </span>
        </>
    )
}
