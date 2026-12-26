'use client'

import { EmptyStateCycle } from '@/core/components/home/resources/components/empty-state-cycle'
import type { EmptyStateName } from '@/core/components/packages/empty-state/types'

import { firstGpuiState } from './first-gpui-state'

const halfCycle = 2100

function loadStates() {
    return import('./gpui-states').then((module) => module.gpuiStates)
}

function variantLabel(_index: number, name: EmptyStateName) {
    return `Illustration::${name}`
}

type Props = {
    href: `/${string}`
}

export function GpuiStage({ href }: Props) {
    return (
        <EmptyStateCycle
            href={href}
            first={firstGpuiState}
            label={variantLabel}
            load={loadStates}
            offset={halfCycle}
        />
    )
}
