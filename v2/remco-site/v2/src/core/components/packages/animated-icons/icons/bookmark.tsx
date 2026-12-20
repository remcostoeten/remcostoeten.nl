import { useId } from 'react'

import { AnimatedIconFrame, type AnimatedIconProps } from '../icon-frame'

import './bookmark.css'

type Props = AnimatedIconProps & {
    saved?: boolean
}

export function AnimatedBookmarkIcon({ saved = false, ...props }: Props) {
    const clip = useId()
    return (
        <AnimatedIconFrame name='bookmark' data-saved={saved ? '' : undefined} {...props}>
            <clipPath id={clip}>
                <path d='M6 26V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v20z' />
            </clipPath>
            <g clipPath={`url(#${clip})`}>
                <g data-part='ink'>
                    <path
                        data-part='notch'
                        d='M6-16v37l6-4.5l6 4.5v-37z'
                        fill='currentColor'
                        stroke='none'
                    />
                </g>
            </g>
            <path d='M6 6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3' />
            <path data-part='edge' strokeDasharray='15 30' d='M6 6v20' />
            <path data-part='edge' strokeDasharray='15 30' d='M18 6v20' />
            <path data-part='notch' d='M6 21l6-4.5l6 4.5' />
        </AnimatedIconFrame>
    )
}
