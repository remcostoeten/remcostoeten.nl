'use client'

import { useEffect, useRef, useState } from 'react'

import type { Href } from '@/types/semantics'

import { RollLabel } from './roll-label'

type Props = {
    href: Href
    label: string
    hint: string
    children?: React.ReactNode
}

const RESET_MS = 2600

export function OutLink({ href, label, hint, children }: Props) {
    const [opened, setOpened] = useState(false)
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

    useEffect(() => () => clearTimeout(timer.current), [])

    function handleClick() {
        clearTimeout(timer.current)
        setOpened(true)
        timer.current = setTimeout(() => setOpened(false), RESET_MS)
    }

    return (
        <a
            className='group/glyph btn overflow-hidden rounded-md px-3 py-1 whitespace-nowrap [perspective:400px]'
            data-copied={opened ? '' : undefined}
            href={href}
            onClick={handleClick}
            rel='me noopener'
            target='_blank'
        >
            {children}
            <RollLabel hint={hint} text={opened ? 'Opened in new tab' : label} />
        </a>
    )
}
