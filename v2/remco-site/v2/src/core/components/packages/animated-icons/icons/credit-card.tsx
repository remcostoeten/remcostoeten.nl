import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './credit-card.css'

export function AnimatedCreditCardIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='credit-card' {...props}>
            <rect x='2.5' y='5' width='19' height='14' rx='3' />
            <path d='M2.5 10h19' />
            <path data-part='number' strokeDasharray='3.5 30' d='M6.5 15h11' />
        </AnimatedIconFrame>
    )
}
