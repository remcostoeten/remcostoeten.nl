import { cn } from '@/core/utils/cn'

type Props = {
    done: boolean
}

const shape = 'origin-center transition-[opacity,scale] duration-200 ease-(--ease-out-quint)'

/**
 * @name CopyMark
 * @description Copy icon that turns into a check while a copy status is shown.
 * @example
 * <CopyMark done={status === "Copied"} />
 */
export function CopyMark({ done }: Props) {
    return (
        <svg
            aria-hidden='true'
            className='size-3.5 shrink-0'
            fill='none'
            stroke='currentColor'
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth='1.75'
            viewBox='0 0 24 24'
        >
            <g className={cn(shape, done && 'scale-60 opacity-0')}>
                <rect height='13' rx='2' width='13' x='8' y='8' />
                <path d='M4 16V5a2 2 0 0 1 2-2h11' />
            </g>
            <path className={cn(shape, !done && 'scale-60 opacity-0')} d='m5 12.5 4.5 4.5L19 7.5' />
        </svg>
    )
}
