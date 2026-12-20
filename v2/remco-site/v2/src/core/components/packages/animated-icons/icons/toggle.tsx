import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './toggle.css'

type Props = AnimatedIconProps & {
    on?: boolean
}

export function AnimatedToggleIcon({ on = false, ...props }: Props) {
    return (
        <AnimatedIconFrame name='toggle' data-on={on ? '' : undefined} {...props}>
            <rect x='2' y='6.5' width='20' height='11' rx='5.5' />
            <rect data-part='knob' x='5' y='9.5' width='5' height='5' rx='2.5' />
        </AnimatedIconFrame>
    )
}
