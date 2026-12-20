import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './list.css'

export function AnimatedListIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='list' {...props}>
            <path d='M4 6h.01M4 12h.01M4 18h.01' />
            <g data-part='lines' data-stagger=''>
                <path strokeDasharray='12 30' d='M8 6h15' />
                <path strokeDasharray='12 30' d='M8 12h15' />
                <path strokeDasharray='12 30' d='M8 18h15' />
            </g>
        </AnimatedIconFrame>
    )
}
