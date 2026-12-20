import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './coffee.css'

function wisp(x: number) {
    return `M${x} 11c0-1.5 1.25-1.75 1.25-3.25S${x} 6 ${x} 4.5s1.25-1.75 1.25-3.25`
}

export function AnimatedCoffeeIcon(props: AnimatedIconProps) {
    const fade = useId()
    const mask = useId()
    return (
        <AnimatedIconFrame name='coffee' {...props}>
            <linearGradient id={fade} gradientUnits='userSpaceOnUse' x1='0' y1='1' x2='0' y2='4.5'>
                <stop offset='0' stopColor='#000' />
                <stop offset='1' stopColor='#fff' />
            </linearGradient>
            <mask id={mask} maskUnits='userSpaceOnUse' x='0' y='0' width='24' height='24'>
                <rect width='24' height='24' fill={`url(#${fade})`} stroke='none' />
            </mask>
            <g mask={`url(#${mask})`} data-part='steam' data-stagger=''>
                <path
                    pathLength={1}
                    strokeDasharray='0.42 0.7'
                    strokeDashoffset={-0.22}
                    d={wisp(8)}
                />
                <path
                    pathLength={1}
                    strokeDasharray='0.42 0.7'
                    strokeDashoffset={-0.22}
                    d={wisp(12.25)}
                />
            </g>
            <path d='M4.5 11H17v4.5a5 5 0 0 1-5 5H9.5a5 5 0 0 1-5-5z' />
            <path d='M17 12.75h.75a2.75 2.75 0 0 1 0 5.5h-1.6' />
        </AnimatedIconFrame>
    )
}
