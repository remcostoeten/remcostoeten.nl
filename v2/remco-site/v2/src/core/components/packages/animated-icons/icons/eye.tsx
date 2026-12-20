import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './eye.css'

const eyePath =
    'M2.4 12.9a1.9 1.9 0 0 1 0-1.8C4.6 7.3 8 5 12 5s7.4 2.3 9.6 6.1a1.9 1.9 0 0 1 0 1.8C19.4 16.7 16 19 12 19s-7.4-2.3-9.6-6.1z'

type Props = AnimatedIconProps & {
    off?: boolean
}

export function AnimatedEyeIcon({ off = false, ...props }: Props) {
    const clip = useId()
    return (
        <AnimatedIconFrame name='eye' data-off={off ? '' : undefined} {...props}>
            <clipPath id={clip}>
                <path d={eyePath} />
            </clipPath>
            <g clipPath={`url(#${clip})`}>
                <ellipse data-part='iris' cx='12' cy='12' rx='3' ry='3' />
            </g>
            <path d={eyePath} />
            <path data-part='slash' pathLength={1} d='M4 4l16 16' />
        </AnimatedIconFrame>
    )
}
