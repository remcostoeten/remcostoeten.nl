import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './flask.css'

export function AnimatedFlaskIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='flask' {...props}>
            <path data-part='bubbles' pathLength={3} strokeDasharray='0 1' d='M12 15V3' />
            <path d='M9 3h6' />
            <path d='M10 3v6.2l-5.2 8.6a1.8 1.8 0 0 0 1.55 2.7h11.3a1.8 1.8 0 0 0 1.55-2.7L14 9.2V3' />
            <path d='M6.5 15h11' />
        </AnimatedIconFrame>
    )
}
