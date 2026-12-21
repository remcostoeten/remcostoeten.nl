'use client'

import { Fragment } from 'react'

import { MoreProjects } from '@/core/components/home/projects/components/more-projects'
import { projects } from '@/core/components/home/projects/data/projects-data'

import { Picker } from '../_harness/picker'
import { useVariant } from '../_harness/use-variant'
import { AfterHours } from './after-hours'
import { Branches } from './branches'
import { Downloads } from './downloads'
import { Log } from './log'
import { Ridges } from './ridges'

import '@/core/components/home/projects/styles/projects.css'

const variants = [
    { name: 'Branches', View: Branches },
    { name: 'Log', View: Log },
    { name: 'Ridges', View: Ridges },
    { name: 'Hours', View: AfterHours },
    { name: 'Downloads', View: Downloads }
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
                </header>
                <div className='ps-body'>
                    <Fragment key={`${current}-${run}`}>
                        <View />
                    </Fragment>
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
