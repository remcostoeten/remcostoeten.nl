import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './waves.css'

function wave(y: number) {
    return `M-6 ${y}q2.25-3 4.5 0t4.5 0t4.5 0t4.5 0t4.5 0t4.5 0`
}

export function AnimatedWavesIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='waves' {...props}>
            <g data-part='waves' data-stagger=''>
                <path pathLength={3} strokeDasharray='2 3' strokeDashoffset={-1} d={wave(6.5)} />
                <path pathLength={3} strokeDasharray='2 3' strokeDashoffset={-1} d={wave(12)} />
                <path pathLength={3} strokeDasharray='2 3' strokeDashoffset={-1} d={wave(17.5)} />
            </g>
        </AnimatedIconFrame>
    )
}
