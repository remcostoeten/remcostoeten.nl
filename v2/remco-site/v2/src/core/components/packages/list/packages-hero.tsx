import { Bell, ChartNoAxesColumn, Command, LockKeyhole } from 'lucide-react'

import { cn } from '@/core/utils/cn'

const parcels = [
    { name: 'spoar', Icon: ChartNoAxesColumn, x: 330, y: 82, delay: '[animation-delay:0ms]' },
    { name: 'auth-drawer', Icon: LockKeyhole, x: 188, y: 158, delay: '[animation-delay:75ms]' },
    { name: 'use-shortcut', Icon: Command, x: 472, y: 158, delay: '[animation-delay:150ms]' },
    { name: 'notifier', Icon: Bell, x: 330, y: 234, delay: '[animation-delay:200ms]' }
]

export function PackagesHero() {
    return (
        <svg
            aria-hidden='true'
            className='absolute inset-x-0 top-0 h-[85%] w-full text-foreground max-md:scale-110'
            fill='none'
            stroke='currentColor'
            strokeLinejoin='round'
            viewBox='0 0 660 400'
        >
            <defs>
                <pattern
                    height='32'
                    id='pkg-grid'
                    patternUnits='userSpaceOnUse'
                    width='64'
                    x='10'
                    y='12'
                >
                    <path d='M0 16 32 0 64 16 32 32Z' strokeOpacity='.1' />
                    <path d='M28 0h8M32 0v4m0 24v4' strokeOpacity='.3' />
                </pattern>
                <pattern height='4' id='pkg-etch' patternUnits='userSpaceOnUse' width='4'>
                    <path d='M0 4 4 0' strokeOpacity='.32' />
                </pattern>
                <pattern height='16' id='pkg-code' patternUnits='userSpaceOnUse' width='13'>
                    <path d='M1 0v16m3 0V0m5 0v16m2 0V0' />
                    <path d='M6 0v16' strokeWidth='2' />
                </pattern>
                <radialGradient id='pkg-fade'>
                    <stop offset='.55' stopColor='white' />
                    <stop offset='1' stopColor='white' stopOpacity='0' />
                </radialGradient>
                <mask id='pkg-mask'>
                    <path d='M0 0h660v400H0z' fill='url(#pkg-fade)' stroke='none' />
                </mask>
                <g id='pkg-box'>
                    <path d='M-108 0 0-54 108 0V72L0 126-108 72Z' fill='var(--color-page-bg)' />
                    <path
                        d='M-108 0 0 54 108 0V72L0 126-108 72Z'
                        fill='currentColor'
                        fillOpacity='.06'
                    />
                    <path d='M0 54 108 0V72L0 126Z' fill='url(#pkg-etch)' />
                    <path d='M-108 10 0 64 108 10M0 54v72' />
                    <path d='M-108 14 0 68 108 14' strokeOpacity='.4' />
                    <g transform='matrix(1 -.5 0 1 16 73)'>
                        <rect fill='var(--color-page-bg)' height='30' rx='2' width='48' />
                        <path d='M6 6h36v18H6Z' fill='url(#pkg-code)' stroke='none' />
                    </g>
                    <path d='M-108 0 0-54 108 0 0 54Z' fill='currentColor' fillOpacity='.1' />
                    <path d='M-94 0 0-47 94 0 0 47Z' strokeDasharray='2 3' strokeOpacity='.5' />
                    <path d='M-97 52v9l12 6v-9zm4 2v9m4 2v-9M-81 69l17 8' />
                </g>
            </defs>
            <path d='M0 0h660v400H0z' fill='url(#pkg-grid)' mask='url(#pkg-mask)' stroke='none' />
            {parcels.map(({ name, Icon, x, y, delay }) => (
                <g key={name} transform={`translate(${x} ${y})`}>
                    <path
                        d='M-108 93 0 39 108 93 0 147Z'
                        fill='currentColor'
                        fillOpacity='.08'
                        strokeDasharray='3 4'
                        strokeOpacity='.45'
                    />
                    <path
                        d='M-108 72v21M0 126v21M108 72v21'
                        strokeDasharray='2 3'
                        strokeOpacity='.5'
                    />
                    <g
                        className={cn(
                            'motion-safe:animate-[pkg-settle_800ms_var(--ease-out-quint)_backwards]',
                            delay
                        )}
                    >
                        <g className='group motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-(--ease-out-quint) motion-safe:hover:-translate-y-4'>
                            <use href='#pkg-box' />
                            <g transform='matrix(1 .5 -1 .5 0 0)'>
                                <Icon
                                    className='transition-colors group-hover:text-emerald-700 dark:group-hover:text-brand-400'
                                    size={52}
                                    strokeWidth={1.4}
                                    x={-26}
                                    y={-26}
                                />
                            </g>
                            <text
                                className='font-mono text-[12px]'
                                fill='currentColor'
                                stroke='none'
                                transform='matrix(1 .5 0 1 -98 36)'
                            >
                                {name}
                            </text>
                        </g>
                    </g>
                </g>
            ))}
        </svg>
    )
}
