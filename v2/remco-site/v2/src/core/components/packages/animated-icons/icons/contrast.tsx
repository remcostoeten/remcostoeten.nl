import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './contrast.css'

export function AnimatedContrastIcon(props: AnimatedIconProps) {
    const mask = useId()
    return (
        <AnimatedIconFrame name='contrast' {...props}>
            <mask id={mask} maskUnits='userSpaceOnUse' x='0' y='0' width='24' height='24'>
                <rect
                    data-part='half'
                    x='12'
                    y='0'
                    width='12'
                    height='24'
                    fill='#fff'
                    stroke='none'
                />
                <ellipse
                    data-part='terminator'
                    cx='12'
                    cy='12'
                    rx='0.01'
                    ry='9.1'
                    fill='#000'
                    stroke='none'
                />
            </mask>
            <circle
                cx='12'
                cy='12'
                r='9'
                fill='currentColor'
                stroke='none'
                mask={`url(#${mask})`}
            />
            <circle cx='12' cy='12' r='9' />
        </AnimatedIconFrame>
    )
}
