import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './lock.css'

export function AnimatedLockIcon(props: AnimatedIconProps) {
    const clip = useId()
    return (
        <AnimatedIconFrame name='lock' {...props}>
            <clipPath id={clip}>
                <rect data-part='free-leg' x='-2' y='-2' width='30' height='12.5' />
                <rect x='15' y='-2' width='2' height='12.5' />
            </clipPath>
            <g clipPath={`url(#${clip})`}>
                <rect data-part='shackle' x='8' y='3.75' width='8' height='14' rx='4' />
            </g>
            <rect x='4.75' y='10.5' width='14.5' height='10.5' rx='2.5' />
            <path data-part='keyhole' d='M12 14.75v2' />
        </AnimatedIconFrame>
    )
}
