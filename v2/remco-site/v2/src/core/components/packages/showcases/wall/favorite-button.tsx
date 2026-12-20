'use client'

import { useState } from 'react'

import { AnimatedHeartIcon } from '@/core/components/packages/animated-icons/icons/heart'
import { cn } from '@/core/utils/cn'

type Props = {
    name: string
    active: boolean
    onToggle: () => void
}

export function FavoriteButton({ name, active, onToggle }: Props) {
    const [popping, setPopping] = useState(false)

    return (
        <button
            aria-label={active ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
            aria-pressed={active}
            className={cn(
                'absolute top-2 right-2 z-20 flex size-8 cursor-pointer items-center justify-center rounded-md transition-[opacity,scale,filter,color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none group-hover/tile:scale-100 group-hover/tile:opacity-100 group-hover/tile:blur-none group-hover/tile:duration-200 hover:bg-foreground/6 focus-visible:bg-foreground/8 focus-visible:opacity-100 focus-visible:blur-none active:scale-90 [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100 [@media(hover:none)]:blur-none',
                active ? 'scale-100 opacity-100 blur-none' : 'scale-90 opacity-0 blur-[2px]',
                active
                    ? popping
                        ? 'text-rose-500'
                        : 'text-foreground duration-500'
                    : 'text-muted-foreground hover:text-foreground focus-visible:text-foreground'
            )}
            onClick={() => {
                setPopping(!active)
                onToggle()
            }}
            type='button'
        >
            <AnimatedHeartIcon
                className={cn(
                    popping && 'animate-[pk-heart-pop_440ms_cubic-bezier(0.23,1,0.32,1)]'
                )}
                filled={active}
                onAnimationEnd={(event) => {
                    if (event.target === event.currentTarget) setPopping(false)
                }}
                size={16}
            />
        </button>
    )
}
