import type { ReactNode } from 'react'

import { InstallLine } from '@/core/components/packages/code/install-line'
import { IntentLink } from '@/core/components/ui/intent-link'
import { RevealSection } from '@/core/components/ui/reveal-section'

import { EmptyStateStage } from './empty-state-stage'
import { IconStage } from './icon-stage'

import '../styles/resources.css'

type Props = {
    stage: ReactNode
    title: string
    count: string
    description: string
    registry: string
    href: '/components/empty-states' | '/components/animated-icons'
}

const registryBase = 'https://www.remcostoeten.com/r/'

function ResourceCard({ stage, title, count, description, registry, href }: Props) {
    const url = `${registryBase}${registry}.json`
    return (
        <article className='group ps-card'>
            <i className='ps-marks' aria-hidden='true' />
            <div className='ps-card-in rs-in'>
                <div className='relative'>
                    <IntentLink
                        aria-hidden='true'
                        className='absolute inset-0 z-1'
                        href={href}
                        tabIndex={-1}
                    >
                        <span className='sr-only'>{title}</span>
                    </IntentLink>
                    {stage}
                </div>
                <IntentLink href={href} className='rs-link'>
                    <div className='rs-body'>
                        <div className='rs-title'>
                            <span>{title}</span>
                            <span className='rs-count'>{count}</span>
                        </div>
                        <p className='rs-desc'>{description}</p>
                    </div>
                </IntentLink>
                <InstallLine
                    command={`npx shadcn@latest add ${url}`}
                    label={`Copy install command for ${title}`}
                />
            </div>
        </article>
    )
}

export function Resources() {
    return (
        <RevealSection className='ps-sec' id='resources'>
            <header className='ps-head'>
                <h2>UI resources</h2>
                <span className='ps-meta'>
                    <IntentLink
                        href='/components'
                        className='transition-colors outline-none hover:text-foreground focus-visible:text-foreground'
                    >
                        View all
                    </IntentLink>
                </span>
            </header>
            <div className='ps-body'>
                <p className='ps-lead'>
                    Components from my own projects. One shadcn command copies the source into your
                    codebase, so you can change anything. The empty states also come as a{' '}
                    <IntentLink href='/components/gpui-empty-states'>GPUI crate</IntentLink> for
                    Rust apps.
                </p>
                <div className='rs-grid'>
                    <ResourceCard
                        stage={<EmptyStateStage href='/components/empty-states' />}
                        title='Empty States'
                        count='41 states'
                        description='Empty states with copy, actions and motion.'
                        registry='empty-state'
                        href='/components/empty-states'
                    />
                    <ResourceCard
                        stage={<IconStage href='/components/animated-icons' />}
                        title='Animated Icons'
                        count='71 icons'
                        description='Stroke icons whose parts move on hover.'
                        registry='animated-icons'
                        href='/components/animated-icons'
                    />
                </div>
            </div>
        </RevealSection>
    )
}
