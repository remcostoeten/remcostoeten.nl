import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './check-circle.css'

export function AnimatedCheckCircleIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='check-circle' {...props}>
            <path data-part='ring' pathLength={100} d='M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20' />
            <path data-part='tick' pathLength={1} d='M8 12.5l2.5 2.5L16 9' />
        </AnimatedIconFrame>
    )
}
