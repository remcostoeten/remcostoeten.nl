import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './compass.css'

export function AnimatedCompassIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='compass' {...props}>
            <circle cx='12' cy='12' r='9.5' />
            <path data-part='needle' d='M15.75 8.25l-2.1 5.4l-5.4 2.1l2.1-5.4z' />
        </AnimatedIconFrame>
    )
}
