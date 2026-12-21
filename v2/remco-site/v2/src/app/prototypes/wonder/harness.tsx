'use client'

import { Fragment } from 'react'

import { MoreProjects } from '@/core/components/home/projects/components/more-projects'
import { projects } from '@/core/components/home/projects/data/projects-data'

import { Picker } from '../_harness/picker'
import { useVariant } from '../_harness/use-variant'
import { Desk } from './desk'
import { Exploded } from './exploded'
import { Tiles } from './tiles'
import { Turntable } from './turntable'

import '@/core/components/home/projects/styles/projects.css'

const variants = [
    { name: 'Tiles', View: Tiles },
    { name: 'Turntable', View: Turntable },
    { name: 'Exploded', View: Exploded },
    { name: 'Desk', View: Desk }
]

type Props = {
    requested: number
}

export function Harness({ requested }: Props) {
    const { current, run, pick, replay } = useVariant(variants.length, requested)
    const { View } = variants[current]

    return (
        <>
            <section className='ps-sec' data-shown='' id='projects'>
                <header className='ps-head'>
                    <h2>Projects</h2>
                    <span className='ps-meta'>Built after hours</span>
                </header>
                <Fragment key={`${current}-${run}`}>
                    <View />
                </Fragment>
                <div className='px-6 pb-6'>
                    <MoreProjects offset={projects.length} />
                </div>
            </section>
            <Picker
                current={current}
                names={variants.map(({ name }) => name)}
                onPick={pick}
                onReplay={replay}
            />
        </>
    )
}
