import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './image.css'

export function AnimatedImageIcon(props: AnimatedIconProps) {
    const sky = useId()
    return (
        <AnimatedIconFrame name='image' {...props}>
            <clipPath id={sky}>
                <path d='M3 3h18v11.6l-2.9-2.9a2.2 2.2 0 0 0-3.1 0L5.7 21H3z' />
            </clipPath>
            <g clipPath={`url(#${sky})`}>
                <circle data-part='sun' cx='8.5' cy='8.5' r='1.75' />
            </g>
            <rect x='3' y='3' width='18' height='18' rx='4' />
            <path d='M21 14.6l-2.9-2.9a2.2 2.2 0 0 0-3.1 0L5.8 20.9' />
        </AnimatedIconFrame>
    )
}
