import type { Metadata } from 'next'
import { Suspense } from 'react'

import { Experience } from '@/core/components/home/experience/components/experience'
import { Intro } from '@/core/components/home/intro/components/intro'
import { Stack } from '@/core/components/home/stack/components/stack'
import { SectionBand } from '@/core/components/ui/section-band'

import { Harness } from './harness'

export const metadata: Metadata = {
    title: 'Preview banner prototypes',
    robots: { index: false, follow: false }
}

type Props = {
    searchParams: Promise<{ v?: string }>
}

async function Picked({ searchParams }: Props) {
    const { v } = await searchParams
    return <Harness requested={Number(v)} />
}

export default function Page({ searchParams }: Props) {
    return (
        <>
            <Intro />
            <SectionBand />
            <Stack />
            <SectionBand />
            <Experience />
            <Suspense>
                <Picked searchParams={searchParams} />
            </Suspense>
        </>
    )
}
