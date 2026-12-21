import { RevealSection } from '@/core/components/ui/reveal-section'

import { toolGroups, toolSwaps } from '../data/stack-data'
import { ToolSwap } from './tool-swap'
import { ToolsDisclosure } from './tools-disclosure'

import '../styles/stack.css'

type TagProps = {
    dot: string
    children: React.ReactNode
}

function Tag({ dot, children }: TagProps) {
    return (
        <span className='tag'>
            <span className={`size-3 rounded-full ${dot}`} />
            {children}
        </span>
    )
}

function StackLead() {
    return (
        <>
            At work I use <Tag dot='bg-violet-400'>Preact</Tag>, <Tag dot='bg-sky-300'>React</Tag>,{' '}
            <Tag dot='bg-indigo-300'>PHP / Symfony</Tag> and <Tag dot='bg-purple-400'>Elixir</Tag>.
            My desktop apps are written in <Tag dot='bg-orange-500'>Rust</Tag>, with{' '}
            <Tag dot='bg-amber-300'>Tauri</Tag> or <Tag dot='bg-lime-400'>GTK</Tag>. For my own web
            projects I use <Tag dot='bg-blue-500'>TypeScript</Tag>,{' '}
            <Tag dot='bg-amber-100'>Bun</Tag> and <Tag dot='bg-blue-400'>Postgres</Tag>.{' '}
            <Tag dot='bg-zinc-300'>GitHub Actions</Tag> and <Tag dot='bg-sky-500'>Docker</Tag>{' '}
            handle the builds and deploys.
        </>
    )
}

export function Stack() {
    return (
        <RevealSection className='ps-sec' id='stack'>
            <header className='ps-head'>
                <h2>Tech Stack</h2>
            </header>
            <div className='ps-body text-sm'>
                <ToolSwap swaps={toolSwaps} />
                <ToolsDisclosure lead={<StackLead />}>
                    <span className='mb-3 inline-flex text-sm text-muted-foreground'>
                        Everything I've worked with:
                    </span>
                    <div>
                        {toolGroups.map((group) => (
                            <div className='mb-6' key={group.title}>
                                <h3 className='mb-2 text-sm text-muted-foreground uppercase'>
                                    {group.title}
                                </h3>
                                <div className='flex flex-wrap gap-2'>
                                    {group.tools.map((tool) => (
                                        <div
                                            className='flex items-center gap-1 rounded-sm border bg-(--color-tag-bg) px-2 py-1 text-xs font-medium transition-colors'
                                            key={tool}
                                        >
                                            <span className='size-3 rounded-full bg-muted-foreground' />
                                            <span>{tool}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </ToolsDisclosure>
            </div>
        </RevealSection>
    )
}
