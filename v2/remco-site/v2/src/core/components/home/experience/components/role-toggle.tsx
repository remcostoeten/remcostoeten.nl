'use client'

import type { ReactNode } from 'react'

import { useRoles } from './timeline-track'

type PanelProps = {
    index: number
    children: ReactNode
}

type TriggerProps = PanelProps & {
    title: string
    icon: ReactNode
}

function panelId(index: number) {
    return `role-panel-${index}`
}

export function RoleTrigger({ index, title, icon, children }: TriggerProps) {
    const { open, toggle } = useRoles()

    return (
        <div className='group/role cursor-pointer' onClick={() => toggle(index)}>
            <h4 className='text-sm font-medium'>
                <button
                    aria-controls={panelId(index)}
                    aria-expanded={open === index}
                    className='group flex cursor-pointer items-center gap-2 text-left transition-colors duration-150 outline-none focus-visible:text-[rgb(var(--glare))]'
                    type='button'
                >
                    {title}
                    <span className='flex text-muted-foreground/60 transition-colors duration-150 group-hover/role:text-foreground group-focus-visible:text-[rgb(var(--glare))]'>
                        {icon}
                    </span>
                </button>
            </h4>
            {children}
        </div>
    )
}

export function RolePanel({ index, children }: PanelProps) {
    const { open } = useRoles()
    const expanded = open === index

    return (
        <div
            id={panelId(index)}
            data-open={expanded ? '' : undefined}
            inert={!expanded}
            className='grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-out data-open:grid-rows-[1fr] data-open:opacity-100'
        >
            <div className='overflow-hidden'>{children}</div>
        </div>
    )
}
