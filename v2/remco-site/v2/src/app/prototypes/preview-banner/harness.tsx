'use client'

import { Fragment } from 'react'

import { Picker } from '../_harness/picker'
import { useVariant } from '../_harness/use-variant'
import { Band, forgetSeen, Slot, Tab } from './variants'

import './banners.css'

const variants = [
    { name: 'Tab', View: Tab },
    { name: 'Slot', View: Slot },
    { name: 'Band', View: Band }
]

type Props = {
    requested: number
}

export function Harness({ requested }: Props) {
    const { current, run, pick, replay } = useVariant(variants.length, requested)
    const { View } = variants[current]

    function restart() {
        forgetSeen()
        replay()
    }

    return (
        <>
            <Fragment key={`${current}-${run}`}>
                <View />
            </Fragment>
            <Picker
                current={current}
                names={variants.map(({ name }) => name)}
                onPick={pick}
                onReplay={restart}
            />
        </>
    )
}
