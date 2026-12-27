'use client'

import { useState } from 'react'

import NumberFlow from '@number-flow/react'

import { AnimatedHeartIcon } from '@/core/components/packages/animated-icons/icons/heart'
import { cn } from '@/core/utils/cn'

const placements = {
    tile: 'absolute top-2 right-2 h-7 px-2',
    dense: 'absolute top-1.5 right-1.5 h-6 px-1.5',
    detail: 'relative -mr-2 ml-auto h-7 px-2.5'
}

const sparkAngles = [0, 60, 120, 180, 240, 300]

type Props = {
    name: string
    active: boolean
    count: number
    placement: keyof typeof placements
    onToggle: () => void
}

export function FavoriteButton({ name, active, count, placement, onToggle }: Props) {
    const [popping, setPopping] = useState(false)
    const resting = !active && count === 0 && placement !== 'detail'

    return (
        <button
            aria-label={`${active ? `Remove ${name} from favorites` : `Add ${name} to favorites`}, ${count} in total`}
            aria-pressed={active}
            className={cn(
                'z-20 flex cursor-pointer items-center justify-center rounded-full transition-[opacity,scale,filter,color,background-color] duration-150 ease-(--ease-out-quint) outline-none group-hover/tile:scale-100 group-hover/tile:opacity-100 group-hover/tile:blur-none group-hover/tile:duration-200 focus-visible:opacity-100 focus-visible:blur-none active:scale-90 [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100 [@media(hover:none)]:blur-none',
                placements[placement],
                resting && 'scale-90 opacity-0 blur-[2px]',
                active
                    ? 'bg-rose-500/12 text-rose-500 hover:bg-rose-500/20 focus-visible:bg-rose-500/24'
                    : 'text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:bg-foreground/12 focus-visible:text-foreground',
                !active && count > 0 && 'bg-foreground/6'
            )}
            onClick={() => {
                setPopping(!active)
                onToggle()
            }}
            type='button'
        >
            <span className='relative flex'>
                <AnimatedHeartIcon
                    className={cn(popping && 'animate-[pk-heart-pop_440ms_var(--ease-out-quint)]')}
                    filled={active}
                    onAnimationEnd={(event) => {
                        if (event.target === event.currentTarget) setPopping(false)
                    }}
                    size={14}
                />
                {popping
                    ? sparkAngles.map((angle) => (
                          <span
                              aria-hidden='true'
                              className='pointer-events-none absolute top-1/2 left-1/2'
                              key={angle}
                              style={{ rotate: `${angle}deg` }}
                          >
                              <span className='absolute -top-0.5 -left-0.5 size-1 animate-[pk-heart-spark_440ms_var(--ease-out-quint)_forwards] rounded-full bg-rose-500' />
                          </span>
                      ))
                    : null}
            </span>
            <span
                aria-hidden='true'
                className={cn(
                    'grid text-xs font-medium tabular-nums transition-[grid-template-columns,margin,opacity] duration-300 ease-(--ease-out-quint)',
                    count > 0 ? 'ml-1.5 grid-cols-[1fr] opacity-100' : 'grid-cols-[0fr] opacity-0'
                )}
            >
                <span className='min-w-0 overflow-hidden'>
                    <NumberFlow value={count} />
                </span>
            </span>
        </button>
    )
}
