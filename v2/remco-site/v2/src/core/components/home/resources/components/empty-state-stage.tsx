'use client'

import type { EmptyStateName } from '@/core/components/packages/empty-state/types'

import { firstEmptyState } from '../data/first-empty-state'
import { EmptyStateCycle } from './empty-state-cycle'

function loadStates() {
    return import('../data/empty-states').then((module) => module.emptyStates)
}

function stateLabel(index: number, name: EmptyStateName) {
    return `state ${String(index + 1).padStart(2, '0')} · ${name}`
}

type Props = {
    href: `/${string}`
}

export function EmptyStateStage({ href }: Props) {
    return (
        <EmptyStateCycle href={href} first={firstEmptyState} label={stateLabel} load={loadStates} />
    )
}
