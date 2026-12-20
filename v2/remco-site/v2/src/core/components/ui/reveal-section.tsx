'use client'

import { useEffect, useRef, type ComponentProps } from 'react'

type Props = Omit<ComponentProps<'section'>, 'ref'>

const STAGGER_MS = 60

let observer: IntersectionObserver | null = null

function revealObserver() {
    observer ??= new IntersectionObserver(
        (entries, current) => {
            entries
                .filter((entry) => entry.isIntersecting)
                .forEach(({ target }, order) => {
                    if (target instanceof HTMLElement)
                        target.style.setProperty('--reveal-delay', `${order * STAGGER_MS}ms`)
                    target.setAttribute('data-shown', '')
                    current.unobserve(target)
                })
        },
        { rootMargin: '0px 0px -10% 0px' }
    )
    return observer
}

/**
 * @name RevealSection
 * @description Section that plays its entrance from CSS at first paint. After hydration, a section that is still below the viewport hides itself and fades in once it scrolls into view.
 *
 * @example
 * <RevealSection className="ps-sec" id="projects">...</RevealSection>
 */
export function RevealSection(props: Props) {
    const ref = useRef<HTMLElement>(null)

    useEffect(() => {
        const node = ref.current
        if (!node) return
        if (node.getBoundingClientRect().top < innerHeight) {
            node.setAttribute('data-shown', '')
            return
        }
        node.setAttribute('data-pending', '')
        const reveal = revealObserver()
        reveal.observe(node)
        return () => reveal.unobserve(node)
    }, [])

    return <section {...props} data-reveal ref={ref} />
}
