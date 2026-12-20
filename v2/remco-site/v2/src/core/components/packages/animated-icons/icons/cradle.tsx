import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './cradle.css'

export function AnimatedCradleIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='cradle' {...props}>
            <path d='M3 4h18' />
            <g data-part='left'>
                <path d='M6.3 4v10.9' />
                <circle cx='6.3' cy='17' r='2.1' />
            </g>
            <path d='M12 4v10.9' />
            <circle cx='12' cy='17' r='2.1' />
            <g data-part='right'>
                <path d='M17.7 4v10.9' />
                <circle cx='17.7' cy='17' r='2.1' />
            </g>
        </AnimatedIconFrame>
    )
}
