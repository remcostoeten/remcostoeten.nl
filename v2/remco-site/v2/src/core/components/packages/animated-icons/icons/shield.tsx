import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './shield.css'

const shieldPath =
    'M12 3c2.2 1.7 4.8 2.6 8 2.8v6c0 4.6-3.2 7.9-8 9.6c-4.8-1.7-8-5-8-9.6v-6c3.2-.2 5.8-1.1 8-2.8z'

export function AnimatedShieldIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='shield' {...props}>
            <path d={shieldPath} />
            <path data-part='pulse' pathLength={1} d='M4 12h4l1.9-3.6l3.5 7l1.8-3.4H20' />
        </AnimatedIconFrame>
    )
}
