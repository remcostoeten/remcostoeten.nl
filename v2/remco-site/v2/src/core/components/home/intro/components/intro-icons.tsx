const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
} as const

export function GithubGlyph() {
    return (
        <svg
            aria-hidden='true'
            className='size-3.5 shrink-0 overflow-visible'
            viewBox='0 0 24 24'
            {...stroke}
        >
            <path d='M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4' />
            <path
                className='origin-[9px_18px] [transform-box:view-box] group-hover/glyph:animate-[glyph-wag_0.6s_ease-in-out] group-focus-visible/glyph:animate-[glyph-wag_0.6s_ease-in-out]'
                d='M9 18c-4.51 2-5-2-7-2'
            />
        </svg>
    )
}

export function LinkedinGlyph() {
    return (
        <svg
            aria-hidden='true'
            className='size-3.5 shrink-0 overflow-visible'
            viewBox='0 0 24 24'
            {...stroke}
        >
            <path d='M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z' />
            <path d='M2 9h4v12H2Z' />
            <circle
                className='group-hover/glyph:animate-[glyph-hop_0.6s_cubic-bezier(0.45,0,0.15,1)] group-focus-visible/glyph:animate-[glyph-hop_0.6s_cubic-bezier(0.45,0,0.15,1)]'
                cx='4'
                cy='4'
                r='2'
            />
        </svg>
    )
}

export function ResumeGlyph() {
    return (
        <svg
            aria-hidden='true'
            className='size-3.5 shrink-0 overflow-visible'
            viewBox='0 0 24 24'
            {...stroke}
        >
            <path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z' />
            <path d='M14 2v6h6' />
            <path
                className='[stroke-dasharray:1] group-hover/glyph:animate-[glyph-write_0.7s_cubic-bezier(0.45,0,0.15,1)] group-focus-visible/glyph:animate-[glyph-write_0.7s_cubic-bezier(0.45,0,0.15,1)]'
                d='M8 13h8'
                pathLength='1'
            />
            <path
                className='[stroke-dasharray:1] group-hover/glyph:animate-[glyph-write_0.7s_cubic-bezier(0.45,0,0.15,1)_120ms_backwards] group-focus-visible/glyph:animate-[glyph-write_0.7s_cubic-bezier(0.45,0,0.15,1)_120ms_backwards]'
                d='M8 17h5'
                pathLength='1'
            />
        </svg>
    )
}

export function MailGlyph() {
    return (
        <svg
            aria-hidden='true'
            className='size-3.5 shrink-0 overflow-visible'
            viewBox='0 0 24 24'
            {...stroke}
        >
            <g className='group-data-[copied]/glyph:hidden'>
                <rect height='14' rx='2' width='18' x='3' y='5' />
                <path
                    className='origin-[12px_7px] transition-transform duration-[600ms] ease-[cubic-bezier(0.45,0,0.15,1)] [transform-box:view-box] group-hover/glyph:-scale-y-100 group-focus-visible/glyph:-scale-y-100'
                    d='m3 7 9 6 9-6'
                />
            </g>
            <path
                className='hidden origin-center [stroke-dasharray:1] [transform-box:fill-box] group-data-[copied]/glyph:block group-data-[copied]/glyph:animate-[glyph-write_0.5s_cubic-bezier(0.45,0,0.15,1),glyph-pop_0.5s_cubic-bezier(0.34,1.56,0.64,1)]'
                d='m5 12.5 4.5 4.5L19 7.5'
                pathLength='1'
            />
        </svg>
    )
}
