'use client'

import type { ComponentProps } from 'react'

import { PortraitHero } from '@/core/components/blog/components/heroes/portrait'
import { PageHeader } from '@/core/components/ui/page-header'

import { Picker } from '../_harness/picker'
import { useVariant } from '../_harness/use-variant'
import type { Dose } from './trip'
import { TripPortrait } from './trip-portrait'

const LITTLE: Dose = { sky: 0.6, lines: 38, weight: 1.5, strength: 0.85, curl: 0.8, eyes: 0 }
const MORE: Dose = { sky: 0.5, lines: 44, weight: 2, strength: 0.95, curl: 1.05, eyes: 0 }
const FULL: Dose = { sky: 0.25, lines: 52, weight: 2.1, strength: 1, curl: 1.35, eyes: 1 }

const variants = [
    { name: 'Now', dose: null },
    { name: 'A little', dose: LITTLE },
    { name: 'More', dose: MORE },
    { name: 'Full', dose: FULL }
]

type Props = Omit<ComponentProps<typeof PageHeader>, 'art'> & {
    requested: number
}

export function Harness({ requested, ...header }: Props) {
    const { current, run, pick, replay } = useVariant(variants.length, requested, 2)
    const { dose } = variants[current]

    return (
        <>
            <PageHeader
                {...header}
                art={
                    dose ? (
                        <TripPortrait dose={dose} key={`${current}-${run}`} />
                    ) : (
                        <PortraitHero key={run} />
                    )
                }
            />
            <Picker
                current={current}
                names={variants.map(({ name }) => name)}
                onPick={pick}
                onReplay={replay}
            />
        </>
    )
}
