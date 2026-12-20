import type { Metadata } from 'next'

import { MoreProjects } from '@/core/components/home/projects/components/more-projects'
import { projects } from '@/core/components/home/projects/data/projects-data'
import { ProjectTiles } from '@/core/components/home/projects/tiles/components/project-tiles'
import { Resources } from '@/core/components/home/resources/components/resources'
import { SectionBand } from '@/core/components/ui/section-band'

import '@/core/components/home/projects/styles/projects.css'

export const metadata: Metadata = {
    title: 'Project tiles prototype',
    robots: { index: false, follow: false }
}

export default function Page() {
    return (
        <>
            <section className='ps-sec' data-shown='' id='projects'>
                <header className='ps-head'>
                    <h2>Projects</h2>
                    <span className='ps-meta'>Built after hours</span>
                </header>
                <ProjectTiles />
                <div className='border-t border-(--color-border-subtle) px-6 pb-6'>
                    <MoreProjects offset={projects.length} />
                </div>
            </section>
            <SectionBand />
            <Resources />
        </>
    )
}
