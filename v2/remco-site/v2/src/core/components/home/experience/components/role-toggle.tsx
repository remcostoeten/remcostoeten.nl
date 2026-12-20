'use client'

import type { KeyboardEvent, ReactNode } from 'react'

import { useRoles } from './timeline-track'

type Props = {
    index: number
    children: ReactNode
}

function panelId(index: number) {
    return `role-panel-${index}`
}

export function RoleTrigger({ index, children }: Props) {
    const { open, toggle } = useRoles()

    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        toggle(index)
    }

    return (
        <div
            role='button'
            tabIndex={0}
            aria-expanded={open === index}
            aria-controls={panelId(index)}
            onClick={() => toggle(index)}
            onKeyDown={onKeyDown}
            className='group cursor-pointer outline-none'
        >
            {children}
        </div>
    )
}

export function RolePanel({ index, children }: Props) {
    const { open } = useRoles()
    const expanded = open === index

    return (
        <div
            id={panelId(index)}
            data-open={expanded ? '' : undefined}
            inert={!expanded}
            className='grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-out data-open:grid-rows-[1fr] data-open:opacity-100 motion-reduce:transition-opacity'
        >
            <div className='overflow-hidden'>{children}</div>
        </div>
    )
}
