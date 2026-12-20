import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './key.css'

export function AnimatedKeyIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='key' {...props}>
            <ellipse data-part='bow' cx='7.5' cy='12' rx='3.75' ry='3.75' />
            <path d='M11.25 12H21' />
            <path data-part='teeth' d='M18 12v3M14.75 12v2.5' />
        </AnimatedIconFrame>
    )
}
