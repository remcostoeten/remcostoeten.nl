import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './copy.css'

const sheet =
    'M7.5 14.5c0-3.3 0-4.95 1.025-5.975S11.2 7.5 14.5 7.5s4.95 0 5.975 1.025S21.5 11.2 21.5 14.5s0 4.95-1.025 5.975S17.8 21.5 14.5 21.5s-4.95 0-5.975-1.025S7.5 17.8 7.5 14.5z'

export function AnimatedCopyIcon(props: AnimatedIconProps) {
    const mask = useId()
    return (
        <AnimatedIconFrame name='copy' {...props}>
            <mask id={mask} maskUnits='userSpaceOnUse' x='-4' y='-4' width='32' height='32'>
                <rect x='-4' y='-4' width='32' height='32' fill='#fff' stroke='none' />
                <path data-part='front' d={sheet} fill='#000' stroke='none' />
            </mask>
            <g data-part='sheets'>
                <g mask={`url(#${mask})`}>
                    <path d={sheet} transform='translate(-5 -5)' />
                </g>
                <path data-part='front' d={sheet} />
            </g>
        </AnimatedIconFrame>
    )
}
