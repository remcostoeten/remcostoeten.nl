'use client'

import type { ComponentProps } from 'react'

import { PageHeader } from '@/core/components/ui/page-header'

import { Picker } from '../_harness/picker'
import { useVariant } from '../_harness/use-variant'
import { Balloon } from './balloon'
import { Moth } from './moth'
import { Octopus } from './octopus'
import { Shell } from './shell'
import { Snail } from './snail'
import { Vendor } from './vendor'

const variants = [
    { name: 'Moth', View: Moth },
    { name: 'Octopus', View: Octopus },
    { name: 'Balloon', View: Balloon },
    { name: 'Vendor', View: Vendor },
    { name: 'Snail', View: Snail },
    { name: 'Shell', View: Shell }
]
type Props = Omit<ComponentProps<typeof PageHeader>, 'art'> & {
    requested: number
}

export function Harness({ requested, ...header }: Props) {
    const { current, run, pick, replay } = useVariant(variants.length, requested)
    const { View } = variants[current]

    return (
        <>
            <PageHeader {...header} art={<View key={`${current}-${run}`} />} />
            <Picker
                current={current}
                names={variants.map(({ name }) => name)}
                onPick={pick}
                onReplay={replay}
            />
        </>
    )
}
