import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './theme.css'

type Props = AnimatedIconProps & {
    dark?: boolean
}

export function AnimatedThemeIcon({ dark = false, ...props }: Props) {
    const sky = useId()
    const lit = useId()
    const face = useId()
    return (
        <AnimatedIconFrame name='theme' data-dark={dark ? '' : undefined} {...props}>
            <mask id={sky} maskUnits='userSpaceOnUse' x='-2' y='-2' width='28' height='28'>
                <rect x='-2' y='-2' width='28' height='28' fill='#fff' stroke='none' />
                <circle data-part='disc' cx='12' cy='12' r='4' fill='#000' stroke='none' />
                <circle data-part='shadow' cx='25' cy='-1' r='7' fill='#000' stroke='none' />
            </mask>
            <mask id={lit} maskUnits='userSpaceOnUse' x='-2' y='-2' width='28' height='28'>
                <rect x='-2' y='-2' width='28' height='28' fill='#fff' stroke='none' />
                <circle data-part='shadow' cx='25' cy='-1' r='7' fill='#000' stroke='none' />
            </mask>
            <clipPath id={face}>
                <circle data-part='rim' cx='12' cy='12' r='4.75' />
            </clipPath>
            <path
                mask={`url(#${sky})`}
                d='M12 5.25V3.6M12 20.4v-1.65M5.25 12H3.6M20.4 12h-1.65M7.23 7.23L6.06 6.06M17.94 17.94l-1.17-1.17M7.23 16.77l-1.17 1.17M17.94 6.06l-1.17 1.17'
            />
            <g mask={`url(#${lit})`}>
                <circle data-part='disc' cx='12' cy='12' r='4' />
            </g>
            <g clipPath={`url(#${face})`}>
                <circle data-part='shadow' cx='25' cy='-1' r='7' />
            </g>
        </AnimatedIconFrame>
    )
}
