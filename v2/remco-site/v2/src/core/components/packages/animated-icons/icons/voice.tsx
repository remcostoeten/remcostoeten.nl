import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './voice.css'

const bars = [
    { x: 4, size: 'low', dash: '0.22 2', offset: -0.39 },
    { x: 8, size: 'mid', dash: '0.56 2', offset: -0.22 },
    { x: 12, size: 'high', dash: '0.89 2', offset: -0.055 },
    { x: 16, size: 'mid', dash: '0.56 2', offset: -0.22 },
    { x: 20, size: 'low', dash: '0.22 2', offset: -0.39 }
]

export function AnimatedVoiceIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='voice' {...props}>
            <g data-part='bars' data-stagger=''>
                {bars.map((bar) => (
                    <path
                        key={bar.x}
                        data-bar={bar.size}
                        pathLength={1}
                        strokeDasharray={bar.dash}
                        strokeDashoffset={bar.offset}
                        d={`M${bar.x} 3v18`}
                    />
                ))}
            </g>
        </AnimatedIconFrame>
    )
}
