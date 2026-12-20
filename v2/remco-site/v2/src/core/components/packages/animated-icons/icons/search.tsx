import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './search.css'

export function AnimatedSearchIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='search' {...props}>
            <circle cx='10.5' cy='10.5' r='8' />
            <path d='M16.4 16.4L21 21' />
            <circle
                data-part='glint'
                pathLength={100}
                strokeDasharray='20 80'
                strokeDashoffset={-52.5}
                cx='10.5'
                cy='10.5'
                r='4.4'
            />
        </AnimatedIconFrame>
    )
}
