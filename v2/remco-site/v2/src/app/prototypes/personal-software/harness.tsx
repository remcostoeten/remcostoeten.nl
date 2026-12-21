'use client'

import type { ComponentProps } from 'react'

import { TerrainHero } from '@/core/components/blog/components/heroes/terrain'
import { PageHeader } from '@/core/components/ui/page-header'

import { Picker } from '../_harness/picker'
import { useVariant } from '../_harness/use-variant'
import { Ascii } from './ascii'
import { Desk } from './desk'
import { Exploded } from './exploded'

import './art.css'

const variants = [
    { name: 'Exploded', View: Exploded },
    { name: 'ASCII', View: Ascii },
    { name: 'Desk', View: Desk },
    { name: 'Terrain (now)', View: TerrainHero }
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
