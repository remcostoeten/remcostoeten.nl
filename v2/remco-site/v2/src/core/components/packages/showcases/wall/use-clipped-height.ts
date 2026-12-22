import { useLayoutEffect, useRef, useState } from 'react'

import {
    easeOut,
    prefersReducedMotion
} from '@/core/components/packages/empty-state/illustration-motion'
import { usePanelMotion } from '@/core/hooks/use-panel-motion'

import { holdLoops } from './tile-motion'

const viewportShare = 0.8
const footerHeight = 44
const slack = 66
const toggleMs = 300
const fadeHeight = 144
const timing = { duration: toggleMs, easing: easeOut }

/**
 * @name useClippedHeight
 * @description Limits a block to 80% of the viewport. Content that is at most three lines too tall is left whole, so a toggle never reveals next to nothing.
 * @example
 * const { frameRef, contentRef, clipped, cut, height, shown, expanded, toggle } = useClippedHeight();
 */
export function useClippedHeight() {
    const [expanded, setExpanded] = useState(false)
    const closingRef = useRef(false)
    const frameRef = useRef<HTMLDivElement>(null)
    const contentRef = useRef<HTMLDivElement>(null)
    const [size, setSize] = useState({ content: 0, fits: true, limit: Infinity, shown: 0 })
    const recordPanels = usePanelMotion(expanded)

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
            const settled = !expanded
            const shown = frame.offsetHeight
            setSize((current) => {
                const fits = settled ? shown >= height : current.fits
                if (
                    current.content === height &&
                    current.limit === limit &&
                    current.fits === fits &&
                    current.shown === shown
                )
                    return current
                return { content: height, fits, limit, shown }
            })
        }
        measure()
        if (closingRef.current && !prefersReducedMotion()) {
            const from = `100% ${content.offsetHeight + fadeHeight}px`
            content.animate({ maskSize: [from, `100% ${frame.offsetHeight}px`] }, timing)
        }
        closingRef.current = false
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
        const frame = frameRef.current
        if (frame) recordPanels(frame, [frame], timing)
        closingRef.current = expanded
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
        height: clipped ? (expanded ? size.content : size.limit) : undefined,
        shown: size.shown
    }
}
