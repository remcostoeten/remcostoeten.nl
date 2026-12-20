import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './command.css'

export function AnimatedCommandIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='command' {...props}>
            <path
                data-part='knot'
                pathLength={2}
                d='M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3z'
            />
        </AnimatedIconFrame>
    )
}
