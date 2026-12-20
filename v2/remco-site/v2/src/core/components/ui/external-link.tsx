import type { ReactNode } from 'react'

import type { Href } from '@/types/semantics'

type Props = {
    href: Href
    children: ReactNode
}

const glow =
    'before:absolute before:inset-0 before:-z-1 before:bg-[radial-gradient(120%_160%_at_100%_0%,color-mix(in_oklab,var(--foreground)_14%,transparent),transparent_70%)] before:opacity-0 before:transition-opacity before:duration-300 before:ease-out hover:before:opacity-100 focus-visible:before:opacity-100'

const arrowMotion =
    'transition-transform duration-500 ease-[cubic-bezier(0.45,0,0.15,1)] group-hover/glyph:translate-x-3 group-hover/glyph:-translate-y-3 group-focus-visible/glyph:translate-x-3 group-focus-visible/glyph:-translate-y-3'

export function ExternalLink({ href, children }: Props) {
    return (
        <a
            className={`group/glyph relative isolate btn gap-1.5 overflow-hidden rounded-sm px-2 py-1 text-muted-foreground hover:border-foreground/20 hover:text-foreground focus-visible:border-foreground/20 focus-visible:text-foreground active:scale-[0.97] ${glow}`}
            href={href}
            rel='noopener'
            target='_blank'
        >
            {children}
            <svg
                aria-hidden='true'
                className='size-3 shrink-0 overflow-hidden'
                fill='none'
                stroke='currentColor'
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth='1.1'
                viewBox='0 0 12 12'
            >
                <g className={arrowMotion}>
                    <path d='M3 9 9 3M4.5 3H9v4.5' />
                    <path d='M-9 21-3 15M-7.5 15H-3v4.5' />
                </g>
            </svg>
        </a>
    )
}
