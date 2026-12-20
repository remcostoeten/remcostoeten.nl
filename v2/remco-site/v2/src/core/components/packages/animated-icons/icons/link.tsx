import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './link.css'

export function AnimatedLinkIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='link' {...props}>
            <path
                data-part='link'
                pathLength={40}
                strokeDasharray='36.9 3.1'
                d='m9.143 10.691l.207-.207a5.067 5.067 0 1 1 7.166 7.166l-2.866 2.866a5.067 5.067 0 1 1-7.166-7.166z'
            />
            <path
                data-part='link'
                pathLength={40}
                strokeDasharray='36.9 3.1'
                d='m14.857 13.309l-.207.207A5.067 5.067 0 1 1 7.484 6.35l2.866-2.866a5.067 5.067 0 1 1 7.166 7.166z'
            />
        </AnimatedIconFrame>
    )
}
