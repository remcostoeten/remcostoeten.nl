'use client'

import { useEffect, useRef } from 'react'

import { cn } from '@/core/utils/cn'

import { playWhileVisible } from './tile-motion'

type Props = {
    id: string
    name: string
    hoverPlays: boolean
    dense: boolean
    children: React.ReactNode
    favorite?: React.ReactNode
    order?: number
    hidden: boolean
    more: boolean
    peek: boolean
    onOpen: () => void
    onWarm: (pressed: boolean) => void
    onWarmCancel: () => void
}

export function WallTile({
    id,
    name,
    hoverPlays,
    dense,
    children,
    favorite,
    order,
    hidden,
    more,
    peek,
    onOpen,
    onWarm,
    onWarmCancel
}: Props) {
    const ref = useRef<HTMLElement>(null)

    useEffect(() => playWhileVisible(ref.current), [])

    return (
        <div
            className={cn(
                'group/tile relative min-w-0 border-r border-b border-(--color-border-subtle)',
                more && 'transition-opacity duration-300 ease-out starting:opacity-0',
                peek && 'overflow-hidden border-b-0 mask-b-from-10% mask-b-to-75%',
                peek && (dense ? 'h-28' : 'h-44'),
                hidden && 'hidden'
            )}
            data-icon-trigger={hoverPlays ? '' : undefined}
            data-more={more ? '' : undefined}
            id={id}
            inert={peek}
            style={{ order }}
        >
            <section
                aria-hidden='true'
                className={cn(
                    'flex items-center justify-center overflow-hidden text-foreground',
                    dense ? 'h-20 pt-2' : 'h-40'
                )}
                ref={ref}
            >
                {children}
            </section>
            <button
                aria-expanded={false}
                className={cn(
                    'flex w-full cursor-pointer items-baseline text-xs text-muted-foreground transition-colors duration-150 ease-out outline-none after:absolute after:inset-0 hover:text-foreground focus-visible:text-foreground',
                    dense
                        ? 'justify-center px-1 pb-3.5 whitespace-nowrap'
                        : 'justify-between px-4 pb-3 text-left'
                )}
                onClick={onOpen}
                onFocus={() => onWarm(false)}
                onPointerDown={() => onWarm(true)}
                onPointerEnter={() => onWarm(false)}
                onPointerLeave={onWarmCancel}
                type='button'
            >
                {name}
                {dense ? null : (
                    <span aria-hidden='true' className='font-mono text-[11px]'>
                        +
                    </span>
                )}
            </button>
            {favorite}
        </div>
    )
}
