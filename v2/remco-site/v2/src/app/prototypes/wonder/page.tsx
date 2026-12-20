import type { Metadata } from 'next'
import { Suspense } from 'react'

import { Resources } from '@/core/components/home/resources/components/resources'
import { SectionBand } from '@/core/components/ui/section-band'

import { Harness } from './harness'

export const metadata: Metadata = {
    title: 'Project wonder prototypes',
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
            <Suspense>
                <Picked searchParams={searchParams} />
            </Suspense>
            <SectionBand />
            <Resources />
        </>
    )
}
