'use client'

import { lazy, Suspense, useState } from 'react'

const ProjectFanCards = lazy(() =>
    import('./project-fan-cards').then((module) => ({ default: module.ProjectFanCards }))
)

type Props = {
    children: React.ReactNode
}

export function ProjectFan({ children }: Props) {
    const [armed, setArmed] = useState(false)

    function arm() {
        setArmed(true)
    }

    return (
        <a
            className='fan-trigger relative inline font-medium text-foreground outline-none'
            href='#projects'
            onFocus={arm}
            onPointerEnter={arm}
        >
            <span className='relative z-10'>{children}</span>
            <span
                aria-hidden='true'
                className='pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2'
            >
                {armed ? (
                    <Suspense fallback={null}>
                        <ProjectFanCards />
                    </Suspense>
                ) : null}
            </span>
        </a>
    )
}
