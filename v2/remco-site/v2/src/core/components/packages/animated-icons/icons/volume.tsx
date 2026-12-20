import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './volume.css'

const arc = {
    cx: 12,
    cy: 12,
    pathLength: 360,
    strokeDasharray: '88 272',
    strokeDashoffset: 44
}

type Props = AnimatedIconProps & {
    muted?: boolean
}

export function AnimatedVolumeIcon({ muted = false, ...props }: Props) {
    return (
        <AnimatedIconFrame name='volume' data-muted={muted ? '' : undefined} {...props}>
            <path d='M4 8.5h2.6l4-3.4a.85.85 0 0 1 1.4.65v12.5a.85.85 0 0 1-1.4.65l-4-3.4H4A1.5 1.5 0 0 1 2.5 14v-4A1.5 1.5 0 0 1 4 8.5z' />
            <circle data-part='wave' data-wave='new' {...arc} r='0.01' />
            <circle data-part='wave' data-wave='near' {...arc} r='4' />
            <circle data-part='wave' data-wave='far' {...arc} r='8' />
            <path data-part='cross' d='M16.5 9.5l5 5M21.5 9.5l-5 5' />
        </AnimatedIconFrame>
    )
}
