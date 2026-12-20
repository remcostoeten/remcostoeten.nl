import { AnimatedIconFrame, type AnimatedIconProps, dotPath } from '../icon-frame'

import './route.css'

export function AnimatedRouteIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='route' {...props}>
            <path
                data-part='dots'
                pathLength={17}
                strokeDasharray='0 1'
                d='M7.25 19H17a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 0 1 0-7h9.75'
            />
            <circle cx='5' cy='19' r='2.25' />
            <circle cx='19' cy='5' r='2.25' />
            <path d={dotPath(19, 5)} />
        </AnimatedIconFrame>
    )
}
