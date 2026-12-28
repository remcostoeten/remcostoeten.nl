'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'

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
    const [announced, setAnnounced] = useState(false)
    const retryRef = useRef<HTMLButtonElement>(null)
    const digest = errorDigest(error)

    useEffect(() => {
        console.error(error)
    }, [error])

    useEffect(() => {
        retriedPath = null
    }, [])

    useEffect(() => {
        if (!failedAgain) return
        retryRef.current?.focus({ preventScroll: true })
        const timer = window.setTimeout(() => setAnnounced(true), 100)
        return () => window.clearTimeout(timer)
    }, [failedAgain])

    function tryAgain() {
        if (pending) return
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
                            aria-disabled={pending}
                            className='btn h-8 min-w-[104px] justify-center rounded-sm px-3 aria-disabled:cursor-default'
                            onClick={tryAgain}
                            ref={retryRef}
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
                    announced && !pending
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
