import { useLayoutEffect, useRef, useState } from 'react'

import {
    easeOut,
    prefersReducedMotion
} from '@/core/components/packages/empty-state/illustration-motion'

import { holdLoops } from './tile-motion'

const viewportShare = 0.8
const footerHeight = 44
const slack = 66
const toggleMs = 300

/**
 * @name useClippedHeight
 * @description Limits a block to 80% of the viewport. Content that is at most three lines too tall is left whole, so a toggle never reveals next to nothing.
 * @example
 * const { frameRef, contentRef, clipped, cut, height, expanded, toggle } = useClippedHeight();
 */
export function useClippedHeight() {
    const [expanded, setExpanded] = useState(false)
    const fromRef = useRef<number | null>(null)
    const frameRef = useRef<HTMLDivElement>(null)
    const contentRef = useRef<HTMLDivElement>(null)
    const [size, setSize] = useState({ content: 0, fits: true, limit: Infinity })

    useLayoutEffect(() => {
        const frame = frameRef.current
        const content = contentRef.current
        if (!frame || !content) return
        function measure() {
            if (!frame || !content) return
            const limit = Math.round(
                document.documentElement.clientHeight * viewportShare - footerHeight
            )
            const height = content.offsetHeight
            const settled = !expanded && frame.getAnimations().length === 0
            const fitsNow = frame.offsetHeight >= height
            setSize((current) => {
                const fits = settled ? fitsNow : current.fits
                if (current.content === height && current.limit === limit && current.fits === fits)
                    return current
                return { content: height, fits, limit }
            })
        }
        for (const animation of frame.getAnimations()) animation.cancel()
        measure()
        const from = fromRef.current
        fromRef.current = null
        if (from !== null && !prefersReducedMotion()) {
            const heights = [from, frame.offsetHeight].map((height) => `${height}px`)
            const animation = frame.animate(
                { height: heights },
                { duration: toggleMs, easing: easeOut }
            )
            animation.finished.then(measure, () => {})
        }
        const observer = new ResizeObserver(measure)
        observer.observe(frame)
        observer.observe(content)
        addEventListener('resize', measure)
        return () => {
            observer.disconnect()
            removeEventListener('resize', measure)
        }
    }, [expanded])

    function toggle() {
        fromRef.current = frameRef.current?.offsetHeight ?? null
        holdLoops(toggleMs)
        setExpanded(!expanded)
    }

    const clipped = size.content > size.limit + slack
    return {
        frameRef,
        contentRef,
        expanded,
        toggle,
        clipped,
        cut: clipped && !expanded && !size.fits,
        height: clipped ? (expanded ? size.content : size.limit) : undefined
    }
}
