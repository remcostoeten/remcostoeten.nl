import { RevealSection } from '@/core/components/ui/reveal-section'

import { projects } from '../data/projects-data'
import { ProjectTiles } from '../tiles/components/project-tiles'
import { MoreProjects } from './more-projects'

import '../styles/projects.css'

export function Projects() {
    return (
        <RevealSection className='ps-sec' id='projects'>
            <header className='ps-head'>
                <h2>Projects</h2>
                <span className='ps-meta'>Built after hours</span>
            </header>
            <ProjectTiles />
            <div className='border-t border-(--color-border-subtle) px-6 pb-6'>
                <MoreProjects offset={projects.length} />
            </div>
        </RevealSection>
    )
}
