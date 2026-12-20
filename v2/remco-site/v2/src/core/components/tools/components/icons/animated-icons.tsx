import type { SVGProps } from 'react'

import './animated-icons.css'

type Props = SVGProps<SVGSVGElement> & {
    size?: number
}

function iconProps({ size = 24, className, ...rest }: Props) {
    return {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        className: className ? `ai-icon ${className}` : 'ai-icon',
        ...rest
    } as const
}

export function FindReplaceIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <g className='fr-magnifier'>
                <circle cx='11' cy='11' r='8' />
                <path d='m21 21-4.35-4.35' />
            </g>
            <g className='fr-arrow'>
                <path d='M7.8 11.6a3.4 3.4 0 1 1 6.4 0' />
                <path d='M12.9 10.4 14.2 11.7l1.3-1.3' />
            </g>
        </svg>
    )
}

export function VisibilityIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z' />
            <circle className='eye-pupil' cx='12' cy='12' r='3' />
            <path className='eye-slash' pathLength={100} d='M5 4 19.5 20' />
        </svg>
    )
}

export function DiffIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <g className='diff-plus'>
                <path d='M12 4v9' />
                <path d='M7.5 8.5h9' />
            </g>
            <path className='diff-minus' d='M7.5 19.5h9' />
        </svg>
    )
}

export function CoordinateIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <ellipse className='pin-ripple' cx='12' cy='21' rx='2.4' ry='0.9' />
            <g className='pin'>
                <path d='M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0Z' />
                <circle cx='12' cy='10' r='3' />
            </g>
        </svg>
    )
}

export function LocateIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <circle className='locate-ping' cx='12' cy='12' r='4' />
            <circle cx='12' cy='12' r='7' />
            <path d='M12 2v3' />
            <path d='M12 19v3' />
            <path d='M2 12h3' />
            <path d='M19 12h3' />
            <circle
                className='locate-dot'
                cx='12'
                cy='12'
                r='1.6'
                fill='currentColor'
                stroke='none'
            />
        </svg>
    )
}

export function BracesIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <path
                className='brace-left'
                d='M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1'
            />
            <path
                className='brace-right'
                d='M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1'
            />
            <circle
                className='brace-dot'
                cx='12'
                cy='12'
                r='1.4'
                fill='currentColor'
                stroke='none'
            />
        </svg>
    )
}

export function SvgToReactIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <path className='tag-left' d='m8 7-5 5 5 5' />
            <path className='tag-slash' d='m14 4-4 16' />
            <path className='tag-right' d='m16 7 5 5-5 5' />
        </svg>
    )
}

export function LinkExtractIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <path
                className='link-half-a'
                d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'
            />
            <path
                className='link-half-b'
                d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'
            />
        </svg>
    )
}

export function VideoConvertIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <rect className='vc-body' x='2' y='6' width='14' height='12' rx='2' />
            <path className='vc-cone' d='m22 8-6 4 6 4V8Z' />
        </svg>
    )
}

export function ImageConvertIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <rect x='2' y='4' width='12' height='12' rx='1.5' />
            <circle cx='6' cy='8' r='1.2' />
            <path d='m3.5 14 3.2-3 2.1 2 1.6-1.5 2.1 2.5' />
            <g className='g2v-arrow'>
                <path d='M13 18h7' />
                <path d='m17.5 15.5 2.5 2.5-2.5 2.5' />
            </g>
        </svg>
    )
}

export function GifToVideoIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <rect x='2' y='6' width='8' height='12' rx='1.5' />
            <path d='M4.5 9.5h3' />
            <path d='M4.5 12h3' />
            <path d='M4.5 14.5h3' />
            <g className='g2v-arrow'>
                <path d='M12.5 12h4' />
                <path d='m15 9.5 2.5 2.5-2.5 2.5' />
            </g>
            <path className='g2v-play' d='M18.6 9.4v5.2l3.4-2.6Z' />
        </svg>
    )
}

export function VideoToGifIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <path className='v2g-play' d='M2 9.4v5.2l3.4-2.6Z' />
            <g className='v2g-arrow'>
                <path d='M7.5 12h4' />
                <path d='m10 9.5 2.5 2.5-2.5 2.5' />
            </g>
            <rect x='14' y='6' width='8' height='12' rx='1.5' />
            <path d='M16.5 9.5h3' />
            <path d='M16.5 12h3' />
            <path d='M16.5 14.5h3' />
        </svg>
    )
}

export function RadiusIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <circle className='radius-circle' pathLength={100} cx='12' cy='12' r='8' />
            <path className='radius-line' d='M12 12h7.2' />
        </svg>
    )
}

export function RemoveDuplicateLinesIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <path d='M4 6h16' />
            <path className='dedupe-copy' d='M4 12h16' />
            <path className='dedupe-rest' d='M4 18h10' />
        </svg>
    )
}

export function SortLinesIcon(props: Props) {
    return (
        <svg {...iconProps(props)}>
            <g className='sort-arrow'>
                <path d='M6 4v16' />
                <path d='m3 17 3 3 3-3' />
            </g>
            <path className='sort-bar-long' d='M12 6h9' />
            <path d='M12 12h6' />
            <path className='sort-bar-short' d='M12 18h3' />
        </svg>
    )
}
