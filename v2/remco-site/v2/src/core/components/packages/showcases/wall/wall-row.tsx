import { cn } from '@/core/utils/cn'

export type RowState = 'warm' | 'open' | 'closed'

type Props = {
    id: string
    name: string
    below?: string
    order?: number
    state: RowState
    children: React.ReactNode
}

const placement: Record<RowState, string> = {
    warm: 'invisible absolute inset-x-0 top-0',
    open: 'col-span-full',
    closed: 'absolute inset-x-0'
}

export function WallRow({ id, name, below, order, state, children }: Props) {
    return (
        <div
            aria-label={state === 'open' ? name : undefined}
            className={cn('min-w-0 overflow-hidden outline-none', placement[state])}
            data-below={below}
            data-state={state}
            data-wall-row={id}
            inert={state !== 'open'}
            role={state === 'open' ? 'region' : undefined}
            style={{ order }}
            tabIndex={state === 'open' ? -1 : undefined}
        >
            <div className='overflow-hidden'>
                <div>{children}</div>
            </div>
        </div>
    )
}
