import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './home.css'

export function AnimatedHomeIcon(props: AnimatedIconProps) {
    const clip = useId()
    return (
        <AnimatedIconFrame name='home' {...props}>
            <clipPath id={clip}>
                <path d='M0-4h24v24.5H0z' />
            </clipPath>
            <g clipPath={`url(#${clip})`}>
                <path data-part='door' d='M9.5 24v-8a2.5 2.5 0 0 1 5 0v8' />
            </g>
            <path
                data-part='wall'
                d='M12 20.5H8A2.5 2.5 0 0 1 5.5 18V8'
                strokeDasharray='16.4 30'
            />
            <path
                data-part='wall'
                d='M12 20.5h4a2.5 2.5 0 0 0 2.5-2.5V8'
                strokeDasharray='16.4 30'
            />
            <path data-part='roof' d='M3 11.2l7.2-6.3a2.7 2.7 0 0 1 3.6 0l7.2 6.3' />
        </AnimatedIconFrame>
    )
}
