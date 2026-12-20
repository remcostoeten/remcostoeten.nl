type Props = {
    className?: string
    path: string
}

export function Glyph({ className, path }: Props) {
    return (
        <svg
            aria-hidden='true'
            className={className}
            fill='none'
            stroke='currentColor'
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth='1.55'
            viewBox='0 0 24 24'
        >
            <path d={path} />
        </svg>
    )
}
