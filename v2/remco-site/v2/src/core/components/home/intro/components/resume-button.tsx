'use client'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { setResumeView, useResumeView } from '@/core/hooks/use-resume-view'

import { RollLabel } from './roll-label'

type Props = {
    children?: React.ReactNode
}

export function ResumeButton({ children }: Props) {
    const open = useResumeView() === 'cv'
    const still = useReducedMotion()

    function handleClick() {
        if (open) {
            setResumeView('story')
            return
        }
        setResumeView('cv')
        document
            .getElementById('experience')
            ?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
    }

    return (
        <button
            aria-pressed={open}
            className='group/glyph btn overflow-hidden rounded-md px-3 py-1 whitespace-nowrap [perspective:400px] aria-pressed:bg-(--color-button-bg-hover) aria-pressed:text-foreground'
            onClick={handleClick}
            type='button'
        >
            {children}
            <RollLabel hint={open ? 'Close' : 'Open CV'} text={open ? 'Resume open' : 'Resume'} />
        </button>
    )
}
