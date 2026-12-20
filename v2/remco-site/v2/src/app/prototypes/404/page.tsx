import type { Metadata } from 'next'
import { Suspense } from 'react'

import { Harness } from './studies'

export const metadata: Metadata = {
    title: '404 studies',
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
        </>
    )
}
