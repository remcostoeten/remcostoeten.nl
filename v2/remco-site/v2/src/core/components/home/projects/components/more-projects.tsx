'use client'

import { useRef, useState } from 'react'

import { usePanelMotion } from '@/core/hooks/use-panel-motion'
import { easeOutQuint } from '@/core/utils/easing'

import { moreProjects } from '../data/more-projects-data'
import { cssVars } from '../utils/css-vars'
import { RowIcon } from './glyphs'

const VISIBLE_ROWS = 4
const openTiming = { duration: 420, easing: easeOutQuint }
const closeTiming = { duration: 320, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' }

type Props = {
    offset: number
}

export function MoreProjects({ offset }: Props) {
    const total = offset + moreProjects.length
    const [open, setOpen] = useState(false)
    const panelRef = useRef<HTMLDivElement>(null)
    const recordPanels = usePanelMotion(open)

    function toggle() {
        const panel = panelRef.current
        if (panel) recordPanels(panel, [panel], open ? closeTiming : openTiming)
        setOpen(!open)
    }

    return (
        <div className='pj-more'>
            <div className='pj-more-head'>
                <span>More projects</span>
                <span>{moreProjects.length} more</span>
            </div>
            <div className='pj-panel' data-open={open ? '' : undefined} ref={panelRef}>
                <ol className='pj-rows' id='project-more'>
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
                <span aria-hidden='true' className='pj-fade' />
            </div>
            <button
                aria-controls='project-more'
                aria-expanded={open}
                className='pj-toggle'
                onClick={toggle}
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
