'use client'

import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'

import { canAskToRecord, declineRecording, type RecordingClient } from '../utils/recording-consent'

type Props = {
    client: RecordingClient
}

const button =
    'h-8 cursor-pointer rounded-sm px-3 text-sm outline-none transition-colors duration-150 ease-out'

function subscribe() {
    return () => undefined
}

export function RecordingPrompt({ client }: Props) {
    const askable = useSyncExternalStore(
        subscribe,
        () => canAskToRecord(client),
        () => false
    )
    const [answered, setAnswered] = useState(false)

    if (!askable || answered) return null

    return (
        <aside
            aria-labelledby='recording-prompt-title'
            className='fixed bottom-4 left-4 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-md border border-(--color-border-subtle) bg-(--color-card-bg) p-4 text-sm'
        >
            <h2 className='text-foreground' id='recording-prompt-title'>
                Record your visits?
            </h2>
            <p className='mt-1 text-[13px] text-muted-foreground'>
                It helps me find broken or confusing parts of this site. Text and form fields are
                masked.{' '}
                <Link
                    className='underline underline-offset-2 transition-colors outline-none hover:text-foreground focus-visible:text-foreground'
                    href='/privacy'
                >
                    Privacy policy
                </Link>
            </p>
            <div className='mt-3 flex gap-2'>
                <button
                    className={`${button} bg-foreground text-background hover:bg-foreground/85 focus-visible:bg-foreground/75`}
                    onClick={() => {
                        client.consent.grant()
                        setAnswered(true)
                    }}
                    type='button'
                >
                    Allow recording
                </button>
                <button
                    className={`${button} text-muted-foreground hover:bg-foreground/8 hover:text-foreground focus-visible:bg-foreground/10 focus-visible:text-foreground`}
                    onClick={() => {
                        declineRecording()
                        setAnswered(true)
                    }}
                    type='button'
                >
                    No thanks
                </button>
            </div>
        </aside>
    )
}
