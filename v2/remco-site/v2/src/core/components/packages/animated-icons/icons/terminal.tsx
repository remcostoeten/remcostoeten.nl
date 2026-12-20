import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './terminal.css'

export function AnimatedTerminalIcon(props: AnimatedIconProps) {
    const clip = useId()
    return (
        <AnimatedIconFrame name='terminal' {...props}>
            <clipPath id={clip}>
                <rect x='2.5' y='4' width='19' height='16' rx='3.5' />
            </clipPath>
            <g clipPath={`url(#${clip})`}>
                <g data-part='lines'>
                    <path d='M7 9l3 3l-3 3M12.5 15H17' />
                    <path d='M7 21l3 3l-3 3' />
                    <path data-part='typed' strokeDasharray='4.5 20' d='M12.5 27H17' />
                </g>
            </g>
            <rect x='2.5' y='4' width='19' height='16' rx='3.5' />
        </AnimatedIconFrame>
    )
}
