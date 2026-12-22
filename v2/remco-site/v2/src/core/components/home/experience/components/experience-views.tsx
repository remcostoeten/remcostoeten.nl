'use client'

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'

import { usePanelMotion } from '@/core/hooks/use-panel-motion'
import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { beforeResumeViewChange, useResumeView } from '@/core/hooks/use-resume-view'
import { easeOutQuint } from '@/core/utils/easing'

type Props = {
    story: ReactNode
    cv: ReactNode
}

const timing = { duration: 480, easing: easeOutQuint }

export function ExperienceViews({ story, cv }: Props) {
    const view = useResumeView()
    const still = useReducedMotion()
    const ref = useRef<HTMLDivElement>(null)
    const previous = useRef(view)
    const recordPanels = usePanelMotion(view === 'cv')

    useEffect(
        () =>
            beforeResumeViewChange(() => {
                const root = ref.current
                if (root) recordPanels(root, [root], timing)
            }),
        [recordPanels]
    )

    useLayoutEffect(() => {
        const root = ref.current
        if (previous.current === view || !root) return
        previous.current = view
        if (still) return
        root.querySelector<HTMLElement>(`[data-view="${view}"]`)?.animate(
            [
                { opacity: 0, transform: 'translateY(8px)' },
                { opacity: 1, transform: 'none' }
            ],
            { duration: 420, easing: easeOutQuint }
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
            <div>
                <div data-view='story' data-active={view === 'story' ? '' : undefined}>
                    {story}
                </div>
                <div data-view='cv' id='resume' data-active={view === 'cv' ? '' : undefined}>
                    {cv}
                </div>
            </div>
        </div>
    )
}
