'use client'

import Link from 'next/link'
import { Fragment } from 'react'

import { Angler } from '@/core/components/status/angler/angler'
import { NotFoundHero } from '@/core/components/status/not-found-hero'
import { PageHeader } from '@/core/components/ui/page-header'

import { Picker } from '../_harness/picker'
import { useVariant } from '../_harness/use-variant'
import { Iris } from './iris'
import { Scatter } from './scatter'

const variants = [
    { name: 'Iris', View: Iris, hero: false },
    { name: 'Scatter', View: Scatter, hero: false },
    { name: 'Angler', View: Angler, hero: true }
]

type Props = {
    requested: number
}

export function Harness({ requested }: Props) {
    const { current, run, pick, replay } = useVariant(variants.length, requested)
    const { View, hero } = variants[current]

    return (
        <>
            {hero ? (
                <div className='flex min-h-[calc(100dvh-40px)] flex-col'>
                    <NotFoundHero art={<View key={run} />} />
                </div>
            ) : (
                <>
                    <PageHeader
                        title='Page not found'
                        meta='404'
                        trail={[{ href: '/404', label: 'Not found' }]}
                    />
                    <section className='border-y border-border bg-(--color-page-bg) text-foreground'>
                        <Fragment key={`${current}-${run}`}>
                            <View />
                        </Fragment>
                    </section>
                    <nav
                        aria-label='Other destinations'
                        className='flex flex-wrap items-center gap-5 px-6 pt-5 pb-24 text-sm'
                    >
                        {['Home', 'Blog', 'Tools', 'About'].map((name, i) => (
                            <Link
                                key={name}
                                className='py-2 text-muted-foreground first:mr-auto first:text-foreground hover:text-foreground hover:underline'
                                href={i ? '/' + name.toLowerCase() : '/'}
                            >
                                {i ? name + ' ↗' : '← Back home'}
                            </Link>
                        ))}
                    </nav>
                </>
            )}
            <Picker
                current={current}
                names={variants.map(({ name }) => name)}
                onPick={pick}
                onReplay={replay}
            />
        </>
    )
}
