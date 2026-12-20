import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './database.css'

export function AnimatedDatabaseIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='database' {...props}>
            <path d='M4 5.5v13M20 5.5v13' />
            <ellipse cx='12' cy='5.5' rx='8' ry='3' />
            <path data-part='peel' d='M4 5.5c0 1.657 3.582 3 8 3s8-1.343 8-3' />
            <path data-part='row' d='M4 12c0 1.657 3.582 3 8 3s8-1.343 8-3' />
            <path d='M4 18.5c0 1.657 3.582 3 8 3s8-1.343 8-3' />
        </AnimatedIconFrame>
    )
}
