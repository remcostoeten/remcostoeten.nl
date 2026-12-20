import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './upload.css'

export function AnimatedUploadIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='upload' {...props}>
            <path d='M4 15v2.5A2.5 2.5 0 0 0 6.5 20M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5' />
            <path data-part='string-left' d='M6.5 20H12' />
            <path data-part='string-right' d='M17.5 20H12' />
            <path data-part='arrow' d='M12 14.5v-11M8 7.5l4-4l4 4' />
        </AnimatedIconFrame>
    )
}
