'use client'

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { useResumeView } from '@/core/hooks/use-resume-view'
import { easeOutQuint } from '@/core/utils/easing'

type Props = {
    story: ReactNode
    cv: ReactNode
}

export function ExperienceViews({ story, cv }: Props) {
    const view = useResumeView()
    const still = useReducedMotion()
    const ref = useRef<HTMLDivElement>(null)
    const height = useRef(0)
    const previous = useRef(view)
    const resize = useRef<Animation>(null)

    useEffect(() => {
        const root = ref.current
        if (!root) return
        const observer = new ResizeObserver(() => {
            height.current = root.offsetHeight
        })
        observer.observe(root)
        return () => observer.disconnect()
    }, [])

    useLayoutEffect(() => {
        const root = ref.current
        if (previous.current === view || !root) return
        previous.current = view
        if (still) return
        const next = root.querySelector<HTMLElement>(`[data-view="${view}"]`)
        const from = height.current
        resize.current?.cancel()
        resize.current = root.animate(
            [{ height: `${from}px` }, { height: `${root.offsetHeight}px` }],
            {
                duration: 480,
                easing: easeOutQuint
            }
        )
        next?.animate(
            [
                { opacity: 0, transform: 'translateY(8px)' },
                { opacity: 1, transform: 'none' }
            ],
            {
                duration: 420,
                easing: easeOutQuint
            }
        )
        if (view !== 'cv') return
        root.querySelectorAll('.cv-seg').forEach((segment, index) =>
            segment.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], {
                duration: 600,
                delay: 120 + index * 70,
                easing: easeOutQuint,
                fill: 'backwards'
            })
        )
    }, [view, still])

    return (
        <div ref={ref} className='cv-views'>
            <div data-view='story' data-active={view === 'story' ? '' : undefined}>
                {story}
            </div>
            <div data-view='cv' id='resume' data-active={view === 'cv' ? '' : undefined}>
                {cv}
            </div>
        </div>
    )
}
