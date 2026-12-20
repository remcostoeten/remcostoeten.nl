'use client'

import { useEffect } from 'react'

import { Destinations } from '@/core/components/status/destinations'
import { PageHeader } from '@/core/components/ui/page-header'
import { SectionBand } from '@/core/components/ui/section-band'

type Props = {
    error: unknown
    retry: () => void
}

function errorDigest(error: unknown) {
    return error instanceof Error && 'digest' in error ? String(error.digest) : null
}

export default function ErrorPage({ error, retry }: Props) {
    const digest = errorDigest(error)

    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <>
            <title>Something went wrong | Remco Stoeten</title>
            <PageHeader
                lead='This page failed to load. Try again, or go to another page below.'
                meta='Error'
                title='Something went wrong'
                trail={[{ href: '/error', label: 'Error' }]}
            />
            <div className='flex flex-wrap items-center gap-4 px-6 pb-6'>
                <button className='btn h-8 rounded-sm px-3' onClick={() => retry()} type='button'>
                    Try again
                </button>
                {digest ? (
                    <span className='font-mono text-[11px] text-muted-foreground'>
                        Reference {digest}
                    </span>
                ) : null}
            </div>
            <SectionBand />
            <Destinations title='Go somewhere else' />
        </>
    )
}
