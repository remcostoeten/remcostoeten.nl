'use client'

import { useState } from 'react'

import { playIcon } from '@/core/components/packages/animated-icons/icon-frame'

import { iconEntries, type IconEntry } from './entries'

function StateIcon({ entry }: { entry: IconEntry }) {
    const [on, setOn] = useState(false)
    if (!entry.state) return null

    return (
        <button
            aria-label={`${entry.name}, ${entry.state.label.toLowerCase()}`}
            aria-pressed={on}
            className='flex cursor-pointer flex-col items-center gap-2 rounded-sm py-2 font-mono text-[11px] text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:bg-foreground/6 focus-visible:text-foreground aria-pressed:text-foreground'
            onClick={(event) => {
                setOn(!on)
                const icon = event.currentTarget.querySelector<SVGSVGElement>('.animated-icon')
                if (icon) playIcon(icon)
            }}
            type='button'
        >
            {entry.state.render(on, { size: 24, className: 'pointer-events-none' })}
            {entry.state.label}
        </button>
    )
}

export function StateIcons() {
    return (
        <div className='grid grid-cols-4 gap-1'>
            {iconEntries
                .filter((entry) => entry.state)
                .map((entry) => (
                    <StateIcon entry={entry} key={entry.id} />
                ))}
        </div>
    )
}
