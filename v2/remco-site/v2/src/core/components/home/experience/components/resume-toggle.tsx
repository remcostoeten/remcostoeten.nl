'use client'

import type { MouseEvent } from 'react'

import { setResumeView, useResumeView } from '@/core/hooks/use-resume-view'

export function ResumeToggle() {
    const open = useResumeView() === 'cv'

    function onClick(event: MouseEvent<HTMLAnchorElement>) {
        event.preventDefault()
        setResumeView(open ? 'story' : 'cv')
    }

    return (
        <a
            href='#resume'
            aria-expanded={open}
            aria-controls='resume'
            onClick={onClick}
            className='group inline-flex items-center gap-1 transition-colors outline-none hover:text-foreground focus-visible:text-foreground'
        >
            <span>{open ? 'Timeline' : 'Resume'}</span>
            <svg
                className='size-3 shrink-0 overflow-visible transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5'
                viewBox='0 0 12 12'
                fill='none'
                stroke='currentColor'
                strokeWidth='1.25'
                strokeLinecap='round'
                strokeLinejoin='round'
                aria-hidden='true'
            >
                <path
                    d='M11 6 H1'
                    pathLength='1'
                    className='transition-[stroke-dashoffset] duration-300 ease-out [stroke-dasharray:1] [stroke-dashoffset:0.45] group-hover:[stroke-dashoffset:0] group-focus-visible:[stroke-dashoffset:0]'
                />
                <path d='M7 2 L11 6 L7 10' />
            </svg>
        </a>
    )
}
