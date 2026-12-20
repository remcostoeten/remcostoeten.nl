import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './archive.css'

export function AnimatedArchiveIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='archive' {...props}>
            <rect data-part='lid' x='2.75' y='4' width='18.5' height='5' rx='1.6' />
            <path d='M4.75 9v8.5a3 3 0 0 0 3 3h8.5a3 3 0 0 0 3-3V9' />
            <path d='M10 13h4' />
        </AnimatedIconFrame>
    )
}
