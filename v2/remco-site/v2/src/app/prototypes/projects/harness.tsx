'use client'

import { Fragment } from 'react'

import { MoreProjects } from '@/core/components/home/projects/components/more-projects'
import { projects } from '@/core/components/home/projects/data/projects-data'

import { Picker } from '../_harness/picker'
import { useVariant } from '../_harness/use-variant'
import { Desktop } from './desktop'
import { Detail } from './detail'
import { Index } from './index-list'
import { Playable } from './playable'
import { Reel } from './reel'

import '@/core/components/home/projects/styles/projects.css'

const variants = [
    { name: 'Index', View: Index },
    { name: 'Detail', View: Detail },
    { name: 'Desktop', View: Desktop },
    { name: 'Reel', View: Reel },
    { name: 'Playable', View: Playable }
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
                    <p className='ps-lead'>Tools I wanted for myself and built after hours.</p>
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
