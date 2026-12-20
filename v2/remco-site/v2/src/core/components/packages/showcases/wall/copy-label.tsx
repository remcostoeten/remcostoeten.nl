import { cn } from '@/core/utils/cn'

type Props = {
    idle?: 'Copy code' | 'Copy prompt'
    status: 'Copied' | 'Copy failed' | null
}

const stem = 'Cop'

/**
 * @name CopyLabel
 * @description Copy label that keeps the letters "Cop" in place and rolls the rest over to the copy status.
 * @example
 * <CopyLabel idle="Copy prompt" status={status} />
 */
export function CopyLabel({ idle = 'Copy code', status }: Props) {
    const labels = [idle, 'Copied', 'Copy failed']
    const shown = status ?? idle
    return (
        <span className='relative flex'>
            <span aria-live='polite' className='sr-only'>
                {shown}
            </span>
            <span aria-hidden='true'>{stem}</span>
            <span aria-hidden='true' className='grid'>
                {labels.map((label) => {
                    const isShown = label === shown
                    return (
                        <span className='col-start-1 row-start-1 flex whitespace-pre' key={label}>
                            {label
                                .slice(stem.length)
                                .split('')
                                .map((letter, index) => (
                                    <span
                                        className={cn(
                                            'transition-[translate,opacity,filter] ease-(--ease-out-quint)',
                                            isShown
                                                ? 'duration-400'
                                                : 'opacity-0 blur-[2px] duration-200',
                                            !isShown &&
                                                (label === idle
                                                    ? '-translate-y-2'
                                                    : 'translate-y-2')
                                        )}
                                        key={index}
                                        style={{
                                            transitionDelay: `${index * 25 + (isShown ? 60 : 0)}ms`
                                        }}
                                    >
                                        {letter}
                                    </span>
                                ))}
                        </span>
                    )
                })}
            </span>
        </span>
    )
}
