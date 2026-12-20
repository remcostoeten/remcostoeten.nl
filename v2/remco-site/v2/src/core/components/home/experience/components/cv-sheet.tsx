import { cacheLife } from 'next/cache'
import { Fragment, type CSSProperties, type ReactNode } from 'react'

import { site } from '@/core/configs/site-config'

import { cvJobs, cvSegments, cvSkills, cvYears, type CvSegment } from '../data/experience-data'
import { CvPaper } from './cv-paper'
import { PrintButton } from './print-button'

type IconProps = {
    children: ReactNode
}

type SegmentStyle = CSSProperties & Record<'--w' | '--k', string | number>

async function currentYear() {
    'use cache'
    cacheLife('days')
    return new Date().getFullYear()
}

function CvIcon({ children }: IconProps) {
    return (
        <svg
            viewBox='0 0 12 12'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.25'
            strokeLinecap='round'
            strokeLinejoin='round'
            aria-hidden='true'
        >
            {children}
        </svg>
    )
}

function Segment({ segment }: { segment: CvSegment }) {
    const style: SegmentStyle = { '--w': segment.span, '--k': segment.tone }
    return (
        <i
            className='cv-seg'
            data-key={segment.key}
            data-edu={segment.edu ? '' : undefined}
            data-now={segment.now ? '' : undefined}
            style={style}
        >
            <span>{segment.label}</span>
        </i>
    )
}

export async function CvSheet() {
    const year = await currentYear()

    return (
        <CvPaper>
            <header className='cv-top'>
                <div>
                    <p className='cv-name'>Remco Stoeten</p>
                    <p className='cv-role'>Front-end engineer. TypeScript, React, Next.js.</p>
                    <p className='cv-meta'>
                        LEMMER, NL &nbsp;/&nbsp; REMCOSTOETEN.NL &nbsp;/&nbsp; DUTCH, FRISIAN,
                        ENGLISH
                    </p>
                </div>
                <div className='cv-actions'>
                    <a href={site.resume} download>
                        <CvIcon>
                            <path d='M6 1.5v7' />
                            <path d='m3 5.5 3 3 3-3' />
                            <path d='M2 10.5h8' />
                        </CvIcon>
                        PDF
                    </a>
                    <PrintButton>
                        <CvIcon>
                            <path d='M3 4.5V1.5h6v3' />
                            <rect x='1.5' y='4.5' width='9' height='4' rx='1' />
                            <path d='M3.5 7.5h5v3h-5z' />
                        </CvIcon>
                        Print
                    </PrintButton>
                </div>
            </header>
            <div className='cv-axis' aria-hidden='true'>
                <div className='cv-track'>
                    {cvSegments.map((segment) => (
                        <Segment key={segment.key} segment={segment} />
                    ))}
                </div>
                <div className='cv-years'>
                    {cvYears.map(({ year: tick, left }) => (
                        <span key={tick} style={{ left }}>
                            {tick}
                        </span>
                    ))}
                </div>
            </div>
            <section className='cv-sec'>
                <div className='cv-sec-title'>About</div>
                <div>
                    <p>
                        Front-end engineer with a background in graphic design and ten years of
                        building for the web: B2B and B2C e-commerce, open-source govtech, SaaS and
                        e-learning.
                    </p>
                    <p>
                        I care about developer experience, accessibility and performance, and I pick
                        boring, deliberate tech so a team can keep moving fast a year later.
                    </p>
                </div>
            </section>
            <section className='cv-sec'>
                <div className='cv-sec-title'>Experience</div>
                <div>
                    {cvJobs.map((job) => (
                        <div key={job.key} className='cv-job' data-key={job.key}>
                            <div className='cv-job-title'>
                                {job.role} <em>at {job.company}</em>
                            </div>
                            <time>{job.when}</time>
                            <ul>
                                {job.points.map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>
            <section className='cv-sec'>
                <div className='cv-sec-title'>Skills</div>
                <dl className='cv-skills'>
                    {cvSkills.map(([term, value]) => (
                        <Fragment key={term}>
                            <dt>{term}</dt>
                            <dd>{value}</dd>
                        </Fragment>
                    ))}
                </dl>
            </section>
            <section className='cv-sec'>
                <div className='cv-sec-title'>Education</div>
                <div className='cv-job' data-key='roc'>
                    <div className='cv-job-title'>
                        Interactive Graphic Design <em>at ROC Friese Poort</em>
                    </div>
                    <time>2012 - 2016</time>
                    <ul>
                        <li>
                            Graduated in Sneek. Final internship at Tickles, which turned into my
                            first job.
                        </li>
                    </ul>
                </div>
            </section>
            <footer className='cv-foot'>
                <span>REMCO STOETEN / CV</span>
                <span>{year}</span>
            </footer>
        </CvPaper>
    )
}
