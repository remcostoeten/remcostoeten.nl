import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './globe.css'

export function AnimatedGlobeIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='globe' {...props}>
            <circle cx='12' cy='12' r='9.5' />
            <path d='M2.5 12h19' />
            <ellipse data-part='meridian' cx='12' cy='12' rx='4' ry='9.5' />
        </AnimatedIconFrame>
    )
}
