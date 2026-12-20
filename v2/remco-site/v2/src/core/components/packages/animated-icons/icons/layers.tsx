import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './layers.css'

export function AnimatedLayersIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='layers' {...props}>
            <path data-part='sheet' pathLength={100} d='M12 12l-9-4.5L12 3l9 4.5z' />
            <path data-part='edge' pathLength={1} d='M3 12l9 4.5l9-4.5' />
            <path data-part='edge' data-edge='last' pathLength={1} d='M3 16.5L12 21l9-4.5' />
        </AnimatedIconFrame>
    )
}
