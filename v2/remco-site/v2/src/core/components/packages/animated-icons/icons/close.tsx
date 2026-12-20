import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './close.css'

export function AnimatedCloseIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='close' {...props}>
            <path data-part='down' pathLength={1} d='M6 6l12 12' />
            <path data-part='up' pathLength={1} d='M6 18L18 6' />
        </AnimatedIconFrame>
    )
}
