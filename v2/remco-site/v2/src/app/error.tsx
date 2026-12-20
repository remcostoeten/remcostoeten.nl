'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'

import { Destinations } from '@/core/components/status/destinations'
import { StatusPage } from '@/core/components/status/status-page'

type Props = {
    error: unknown
    retry: () => void
}

// A failed retry remounts this page, so the attempt is kept outside its state.
let retriedPath: string | null = null

function errorDigest(error: unknown) {
    return error instanceof Error && 'digest' in error ? String(error.digest) : null
}

export default function ErrorPage({ error, retry }: Props) {
    const pathname = usePathname()
    const [pending, startTransition] = useTransition()
    const [failedAgain] = useState(() => retriedPath === pathname)
    const digest = errorDigest(error)

    useEffect(() => {
        console.error(error)
    }, [error])

    useEffect(() => {
        retriedPath = null
    }, [])

    function tryAgain() {
        retriedPath = pathname
        startTransition(() => retry())
    }

    return (
        <>
            <title>Something went wrong | Remco Stoeten</title>
            <StatusPage
                action={
                    <>
                        <button
                            className='btn h-8 min-w-[104px] justify-center rounded-sm px-3 disabled:cursor-default'
                            disabled={pending}
                            onClick={tryAgain}
                            type='button'
                        >
                            {pending ? 'Trying again' : 'Try again'}
                        </button>
                        {digest ? (
                            <span className='font-mono text-[11px] text-muted-foreground'>
                                Reference {digest}
                            </span>
                        ) : null}
                    </>
                }
                crumb='Error'
                lead={
                    failedAgain && !pending
                        ? 'The page still failed to load.'
                        : 'This page failed to load.'
                }
                lit={pending}
                meta='Runtime error'
                storm
                title='Something went wrong'
            >
                <Destinations title='Go somewhere else' />
            </StatusPage>
        </>
    )
}
