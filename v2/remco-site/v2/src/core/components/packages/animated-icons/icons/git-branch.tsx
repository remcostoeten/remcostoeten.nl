import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './git-branch.css'

export function AnimatedGitBranchIcon(props: AnimatedIconProps) {
    return (
        <AnimatedIconFrame name='git-branch' {...props}>
            <path d='M6 16V3.5' />
            <path d='M8.5 18.5c5.5 0 9.5-4 9.5-10' />
            <circle data-part='trunk' cx='6' cy='18.5' r='2.5' />
            <circle data-part='tip' cx='18' cy='6' r='2.5' />
            <path
                data-part='commit'
                pathLength={100}
                strokeDasharray='0.01 200'
                d='M6 18.5h2.5c5.5 0 9.5-4 9.5-10V6'
            />
        </AnimatedIconFrame>
    )
}
