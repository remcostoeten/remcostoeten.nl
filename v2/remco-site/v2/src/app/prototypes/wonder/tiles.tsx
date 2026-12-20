import type { ReactNode } from 'react'

import { Pulse } from '../objects/pulse'
import { DoraScene, KiekjeScene, SkriuwScene, SpoarScene } from '../objects/scenes'
import { Downloads, GithubLink, items } from './info'

import '../objects/objects.css'

const scenes: Record<string, ReactNode> = {
    skriuw: <SkriuwScene />,
    dora: <DoraScene />,
    spoar: <SpoarScene />,
    kiekje: <KiekjeScene />
}

export function Tiles() {
    return (
        <div className='grid grid-cols-2 gap-px bg-(--color-border-subtle) max-sm:grid-cols-1'>
            {items.map((item) => (
                <article
                    className='group/object relative flex flex-col bg-(--color-page-bg) px-6 pt-2 pb-6'
                    key={item.project.slug}
                >
                    <div className='relative -mx-6'>
                        <Pulse slug={item.project.slug} />
                        <svg
                            aria-hidden='true'
                            className='ob relative h-auto w-full px-6'
                            viewBox='-140 -118 280 220'
                        >
                            {scenes[item.project.slug]}
                        </svg>
                    </div>
                    <h3 className='font-serif text-[24px]/8 font-light tracking-[-0.01em]'>
                        {item.project.title}
                    </h3>
                    <p className='mt-0.5 text-[13px]/5 text-pretty text-muted-foreground'>
                        {item.line}
                    </p>
                    <p className='mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground'>
                        <Downloads item={item} />
                        <GithubLink project={item.project} />
                    </p>
                    <a
                        aria-label={`${item.project.title}, ${item.project.site.label}`}
                        className='absolute inset-0 outline-none focus-visible:bg-foreground/3'
                        href={item.project.site.href}
                        rel='noopener'
                        target='_blank'
                    />
                </article>
            ))}
        </div>
    )
}
