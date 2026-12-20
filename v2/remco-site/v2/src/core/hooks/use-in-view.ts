'use client'

import { useEffect, useState, type RefObject } from 'react'

type Options = {
    threshold?: number
    rootMargin?: string
    once?: boolean
}

/**
 * @name useInView
 * @description Tracks whether an element intersects the viewport, so loops and effects only run while visible.
 * @example const visible = useInView(ref, { threshold: 0.35, once: true });
 */
export function useInView(
    ref: RefObject<Element | null>,
    { threshold = 0, rootMargin, once = false }: Options = {}
) {
    const [inView, setInView] = useState(false)

    useEffect(() => {
        const node = ref.current
        if (!node) return
        const observer = new IntersectionObserver(
            ([entry]) => {
                setInView(entry.isIntersecting)
                if (entry.isIntersecting && once) observer.disconnect()
            },
            { threshold, rootMargin }
        )
        observer.observe(node)
        return () => observer.disconnect()
    }, [ref, threshold, rootMargin, once])

    return inView
}
