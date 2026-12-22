'use client'

import type { ReactNode } from 'react'

import { SlidePanel } from '@/core/components/ui/slide-panel'

import { rolePanelId, useRoles } from './timeline-track'

type PanelProps = {
    index: number
    children: ReactNode
}

type TriggerProps = PanelProps & {
    title: string
    icon: ReactNode
}

export function RoleTrigger({ index, title, icon, children }: TriggerProps) {
    const { open, toggle } = useRoles()

    return (
        <div
            className='group/role cursor-pointer'
            onClick={(event) => toggle(index, event.currentTarget)}
        >
            <h4 className='text-sm font-medium'>
                <button
                    aria-controls={rolePanelId(index)}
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

    return (
        <SlidePanel id={rolePanelId(index)} open={open === index}>
            {children}
        </SlidePanel>
    )
}
