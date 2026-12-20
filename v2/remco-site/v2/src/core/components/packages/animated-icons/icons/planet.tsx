import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './planet.css'

const orbit = 'M21.135 7.933A10 3.2-24 0 1 2.865 16.067A10 3.2-24 0 1 21.135 7.933'

export function AnimatedPlanetIcon(props: AnimatedIconProps) {
    const mask = useId()
    return (
        <AnimatedIconFrame name='planet' {...props}>
            <mask id={mask} maskUnits='userSpaceOnUse' x='-4' y='-4' width='32' height='32'>
                <rect x='-4' y='-4' width='32' height='32' fill='#fff' stroke='none' />
                <circle cx='12' cy='12' r='5.75' fill='#000' stroke='none' />
                <path d='M30.27 3.87L-6.27 20.13L1.86 38.4L38.4 22.14z' fill='#fff' stroke='none' />
            </mask>
            <circle cx='12' cy='12' r='5' />
            <path d='M7.106 10.977A10 3.2-24 0 0 2.865 16.067A10 3.2-24 0 0 21.135 7.933A10 3.2-24 0 0 14.514 7.679' />
            <g mask={`url(#${mask})`}>
                <path
                    data-part='moon'
                    pathLength={1}
                    strokeWidth={3.2}
                    strokeDasharray='0 2'
                    d={orbit}
                />
            </g>
        </AnimatedIconFrame>
    )
}
