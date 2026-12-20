import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './send.css'

export function AnimatedSendIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='send' {...props}>
            <g data-part='plane'>
                <path
                    data-part='wings'
                    d='M19 3.4L4.6 8.2c-1.6.5-1.7 2.2-.2 2.9l6.1 2.4l2.4 6.1c.7 1.5 2.4 1.4 2.9-.2L20.6 5a1.3 1.3 0 0 0-1.6-1.6z'
                />
                <path d='M10.5 13.5l4.4-4.4' />
                <path data-part='spine' d='M10.5 13.5l9.6-9.6' />
            </g>
        </AnimatedIconFrame>
    )
}
