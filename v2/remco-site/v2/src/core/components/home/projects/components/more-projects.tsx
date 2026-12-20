'use client'

import { useState } from 'react'

import { moreProjects } from '../data/more-projects-data'
import { cssVars } from '../utils/css-vars'
import { RowIcon } from './glyphs'

const VISIBLE_ROWS = 4

type Props = {
    offset: number
}

export function MoreProjects({ offset }: Props) {
    const total = offset + moreProjects.length
    const [open, setOpen] = useState(false)

    return (
        <div className='pj-more'>
            <div className='pj-more-head'>
                <span>More projects</span>
                <span>{moreProjects.length} more</span>
            </div>
            <ol className='pj-rows' data-open={open ? '' : undefined} id='project-more'>
                {moreProjects.map((project, index) => (
                    <li
                        className='pj-row'
                        inert={!open && index >= VISIBLE_ROWS}
                        key={project.name}
                        style={cssVars({ '--n': index + 1 })}
                    >
                        <span className='n'>{String(index + offset + 1).padStart(2, '0')}</span>
                        <span className='nm'>{project.name}</span>
                        <span className='ds'>{project.desc}</span>
                        <span className='k'>{project.kind}</span>
                        <span className='lk'>
                            {project.live ? (
                                <a
                                    aria-label={`${project.name}, live site`}
                                    href={project.live}
                                    rel='noopener'
                                    target='_blank'
                                >
                                    <RowIcon kind='web' />
                                </a>
                            ) : null}
                            <a
                                aria-label={`${project.name} on GitHub`}
                                href={project.github}
                                rel='noopener'
                                target='_blank'
                            >
                                <RowIcon kind='github' />
                            </a>
                        </span>
                    </li>
                ))}
            </ol>
            <button
                aria-controls='project-more'
                aria-expanded={open}
                className='pj-toggle'
                onClick={() => setOpen((value) => !value)}
                type='button'
            >
                <svg
                    aria-hidden='true'
                    fill='none'
                    stroke='currentColor'
                    strokeLinecap='round'
                    strokeWidth='1.25'
                    viewBox='0 0 12 12'
                >
                    <path d='M2 6h8' />
                    <path className='pj-plus' d='M6 2v8' />
                </svg>
                <span>{open ? 'Show less' : `View all (${total})`}</span>
            </button>
        </div>
    )
}
