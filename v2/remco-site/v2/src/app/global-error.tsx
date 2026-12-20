'use client'

import { useEffect } from 'react'

import './globals.css'

type Props = {
    error: unknown
    retry: () => void
}

export default function GlobalError({ error, retry }: Props) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <html className='dark' lang='en'>
            <body className='grid min-h-dvh place-items-center bg-(--color-page-bg) px-6 font-sans text-foreground antialiased'>
                <title>Something went wrong | Remco Stoeten</title>
                <main className='flex max-w-sm flex-col gap-4'>
                    <p className='font-mono text-[11px] text-muted-foreground'>Error</p>
                    <h1 className='font-serif text-[28px] leading-9 font-light'>
                        Something went wrong
                    </h1>
                    <p className='text-sm leading-6 text-muted-foreground'>
                        The site failed to load. Try again, or reload the page in a minute.
                    </p>
                    <div className='flex gap-2'>
                        <button
                            className='btn h-8 rounded-sm px-3'
                            onClick={() => retry()}
                            type='button'
                        >
                            Try again
                        </button>
                        <a className='btn h-8 rounded-sm px-3' href='/'>
                            Go home
                        </a>
                    </div>
                </main>
            </body>
        </html>
    )
}
