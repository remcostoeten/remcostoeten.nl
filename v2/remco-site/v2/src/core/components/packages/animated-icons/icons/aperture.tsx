import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './aperture.css'

const blades = [0, 60, 120, 180, 240, 300]

export function AnimatedApertureIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='aperture' {...props}>
            <circle cx='12' cy='12' r='9.5' />
            {blades.map((turn) => (
                <g key={turn} transform={`rotate(${turn})`}>
                    <path data-part='blade' strokeDasharray='10.97 30' d='M12 2.5l7.5 12.99' />
                </g>
            ))}
        </AnimatedIconFrame>
    )
}
