import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './hourglass.css'

const glass = 'M7 3v3.2c0 2.9 5 3.6 5 5.8s-5 2.9-5 5.8V21h10v-3.2c0-2.9-5-3.6-5-5.8s5-2.9 5-5.8V3z'

export function AnimatedHourglassIcon(props: AnimatedIconProps) {
    const clip = useId()
    return (
        <AnimatedIconFrame name='hourglass' {...props}>
            <clipPath id={clip}>
                <path d={glass} />
            </clipPath>
            <g data-part='frame'>
                <g clipPath={`url(#${clip})`} fill='currentColor' stroke='none'>
                    <rect data-part='spent' x='5' y='16.5' width='14' height='4.5' />
                    <rect data-part='filling' x='5' y='3' width='14' height='0.01' />
                </g>
                <path data-part='stream' strokeDasharray='0.01 20' d='M12 12V4' />
                <path d='M5.5 3h13M5.5 21h13' />
                <path d={glass} />
            </g>
        </AnimatedIconFrame>
    )
}
