import { site } from '@/core/configs/site-config'

import { CopyEmailButton } from './copy-email-button'
import { GithubGlyph, LinkedinGlyph, ResumeGlyph } from './intro-icons'
import { OutLink } from './out-link'
import { ResumeButton } from './resume-button'
import { StandWords } from './stand-words'

import '../styles/intro.css'

export function Intro() {
    return (
        <section className='ps-sec z-10' data-reveal id='intro'>
            <div className='ps-body'>
                <div className='flex items-center gap-3'>
                    <div aria-hidden='true' className='relative shrink-0' data-late='mark'>
                        <div className='ps-mono'>
                            <i className='ps-marks' />
                            RS
                        </div>
                    </div>
                    <div>
                        <h1
                            className='relative w-max font-reckless text-2xl leading-7 font-light tracking-tight whitespace-nowrap'
                            data-late='name'
                        >
                            Remco Stoeten
                        </h1>
                        <p
                            className='relative mt-1 w-max text-xs leading-4 whitespace-nowrap text-muted-foreground'
                            data-late='role'
                        >
                            Software engineer{' '}
                            <span aria-hidden='true' className='px-0.5 text-[#525252]'>
                                ·
                            </span>{' '}
                            Netherlands
                        </p>
                    </div>
                </div>
                <p
                    className='relative mt-5 text-[15px] leading-6 text-pretty text-foreground/85'
                    data-late='lead'
                >
                    I studied graphic design, but I've worked as a developer since 2016. It was all
                    front end at the start, and now I do the back end too. After work I build{' '}
                    <a
                        className='group rounded-xs whitespace-nowrap text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors duration-150 outline-none hover:decoration-foreground focus-visible:bg-(--color-button-bg-hover) focus-visible:decoration-foreground'
                        href='#projects'
                    >
                        my own apps
                        <svg
                            aria-hidden='true'
                            className='ml-1 inline size-2.5 text-muted-foreground transition-[translate,color] duration-150 group-hover:translate-y-0.5 group-hover:text-foreground group-focus-visible:text-foreground'
                            fill='none'
                            stroke='currentColor'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth='1.3'
                            viewBox='0 0 12 12'
                        >
                            <path d='M6 1.5v9M2.5 7 6 10.5 9.5 7' />
                        </svg>
                    </a>
                    , mostly because I want to use them myself.
                </p>
                <StandWords />
                <div className='mt-6 flex flex-wrap gap-2'>
                    <span className='relative flex' data-late='github'>
                        <OutLink hint='Repos' href={site.links.github} label='GitHub'>
                            <GithubGlyph />
                        </OutLink>
                    </span>
                    <span className='relative flex' data-late='linkedin'>
                        <OutLink hint='Connect' href={site.links.linkedin} label='LinkedIn'>
                            <LinkedinGlyph />
                        </OutLink>
                    </span>
                    <span className='relative flex' data-late='resume'>
                        <ResumeButton>
                            <ResumeGlyph />
                        </ResumeButton>
                    </span>
                    <span className='relative flex' data-late='email'>
                        <CopyEmailButton domain={site.email.domain} user={site.email.user} />
                    </span>
                </div>
            </div>
        </section>
    )
}
