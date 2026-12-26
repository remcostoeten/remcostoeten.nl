import { site } from '@/core/configs/site-config'

import { ChromaText } from './chroma-text'
import { CopyEmailButton } from './copy-email-button'
import { GithubGlyph, LinkedinGlyph, ResumeGlyph } from './intro-icons'
import { OutLink } from './out-link'
import { ProjectFan } from './project-fan'
import { ResumeButton } from './resume-button'

import '../styles/intro.css'

const inlineLinkClass =
    'text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors duration-150 outline-none hover:decoration-foreground focus-visible:decoration-foreground'

export function Intro() {
    return (
        <section className='ps-sec z-10' data-reveal id='intro'>
            <div className='ps-body'>
                <div className='flex items-center justify-between gap-4'>
                    <div className='flex items-center gap-3'>
                        <div aria-hidden='true' className='ps-mono'>
                            <i className='ps-marks' />
                            RS
                        </div>
                        <div>
                            <h1 className='font-reckless text-xl leading-6 font-light tracking-tight'>
                                Hi, I'm Remco Stoeten
                            </h1>
                            <p className='text-xs leading-4 text-muted-foreground'>
                                Software Engineer <span className='px-0.5 text-[#525252]'>·</span>{' '}
                                Netherlands
                            </p>
                        </div>
                    </div>
                </div>
                <div className='mt-6 flex flex-col gap-3 text-sm leading-6 text-muted-foreground'>
                    <p className='text-[15px] leading-[1.6] text-foreground/85'>
                        I'm a Dutch software engineer with a degree in graphic design. My experience
                        spans B2B and B2C e-commerce, in-house SaaS, large-scale open-source
                        government technology, and e-learning. I currently lead front-end
                        development at a company in the automotive sector, with my work also
                        covering backend development and infrastructure.
                    </p>
                    <p>
                        I hate ugly, slow and in-accessible sites. I care about performance, UI/UX
                        and visually pleasing software
                    </p>

                    <p>
                        Besides my day job I built{' '}
                        <ProjectFan>
                            <ChromaText>Open source software</ChromaText>
                        </ProjectFan>
                    </p>
                    <p>
                        After hours I build&nbsp;
                        <ProjectFan>
                            <ChromaText>personal software</ChromaText>
                        </ProjectFan>
                        : the tools I want to use myself. Most of it is open source, and{' '}
                        <a className={inlineLinkClass} href='#projects'>
                            you'll find it below
                        </a>
                        .
                    </p>
                </div>
                <div className='mt-6 flex flex-wrap gap-2'>
                    <OutLink hint='Repos' href={site.links.github} label='GitHub'>
                        <GithubGlyph />
                    </OutLink>
                    <OutLink hint='Connect' href={site.links.linkedin} label='LinkedIn'>
                        <LinkedinGlyph />
                    </OutLink>
                    <ResumeButton>
                        <ResumeGlyph />
                    </ResumeButton>
                    <CopyEmailButton domain={site.email.domain} user={site.email.user} />
                </div>
            </div>
        </section>
    )
}
