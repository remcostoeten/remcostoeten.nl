'use client'

import { useState, type FormEvent } from 'react'

import { Notifier, notify } from '@remcostoeten/notifier'

const saveDelayMs = 900

function wait(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

export function NotifierDemo() {
    const [isSaving, setIsSaving] = useState(false)

    async function saveProfile(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (isSaving) return

        setIsSaving(true)
        await notify.promise(wait(saveDelayMs), {
            loading: 'Saving profile…',
            success: { title: 'Profile saved', description: 'Your display name is live.' },
            error: 'Could not save profile'
        })
        setIsSaving(false)
    }

    return (
        <div>
            <form
                onSubmit={saveProfile}
                className='flex max-w-md flex-col gap-3 sm:flex-row sm:items-end'
            >
                <label className='min-w-0 flex-1 text-xs font-medium text-foreground'>
                    Display name
                    <input
                        autoComplete='off'
                        name='displayName'
                        defaultValue='Remco Stoeten'
                        className='mt-1.5 h-9 w-full rounded-sm border border-(--color-border-subtle) bg-(--color-tag-bg) px-3 text-sm font-normal transition-colors outline-none focus:border-foreground/30'
                    />
                </label>
                <button
                    type='submit'
                    disabled={isSaving}
                    className='btn h-9 shrink-0 justify-center rounded-sm px-3 text-foreground active:scale-[0.97] disabled:cursor-wait disabled:opacity-60'
                >
                    {isSaving ? 'Saving…' : 'Save changes'}
                </button>
            </form>
            <Notifier position='bottom-right' tone='auto' maxVisible={3} />
        </div>
    )
}
