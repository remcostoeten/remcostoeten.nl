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
                    <p className='font-jetbrains_mono text-[10px] leading-4 text-[#878787] max-[480px]:hidden'>
                        52.84° N, 5.71° E
                    </p>
                </div>
                <div className='mt-6 flex flex-col gap-3 text-sm leading-6 text-muted-foreground'>
                    <p className='text-[15px] leading-[1.6] text-foreground/85'>
                        A Dutch software engineer with a degree in graphic design. Front-end for
                        SaaS, agencies, gov tech and e-learning, now doing whatever the automotive
                        business needs.
                    </p>
                    <p>
                        I hate ugly websites, so I obsess over UX and{' '}
                        <span className='text-foreground'>keyboard accessibility</span>, and I like
                        being part of the architecture talk. I'm also a big advocate of{' '}
                        <span className='text-foreground'>open source</span>.
                    </p>
                    <p>
                        After hours I work on&nbsp;
                        <ProjectFan>
                            <ChromaText>personal software</ChromaText>
                        </ProjectFan>
                        . I can't stand slow software, so I dogfood my own work.{' '}
                        <a className={inlineLinkClass} href='#projects'>
                            Here
                        </a>{' '}
                        you'll find a handful of examples.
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
