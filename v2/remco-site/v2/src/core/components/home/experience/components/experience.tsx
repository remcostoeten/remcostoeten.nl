import { RevealSection } from '@/core/components/ui/reveal-section'

import { CvSheet } from './cv-sheet'
import { ExperienceViews } from './experience-views'
import { ResumeToggle } from './resume-toggle'
import { Timeline } from './timeline'

import '../styles/experience.css'

export function Experience() {
    return (
        <RevealSection className='ps-sec' id='experience'>
            <header className='ps-head'>
                <h2>Experience</h2>
                <span className='ps-meta'>
                    <ResumeToggle />
                </span>
            </header>
            <div className='ps-body'>
                <ExperienceViews story={<Timeline />} cv={<CvSheet />} />
            </div>
        </RevealSection>
    )
}
