'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { KeyCap } from './key-cap'

type Props = {
    label: string
    initial: string
    onSend: (message: string) => void
}

/**
 * @name FavoriteNote
 * @description Note field of a favorite, kept in the visitor's browser: focused on mount, saves with Ctrl or Cmd and Enter, and lights the modifier key while it is held.
 * @example
 * <FavoriteNote initial="" label="What do you like about Backups?" onSend={save} />
 */
export function FavoriteNote({ label, initial, onSend }: Props) {
    const [draft, setDraft] = useState(initial)
    const [held, setHeld] = useState(false)
    const [mod, setMod] = useState('Ctrl')
    const field = useRef<HTMLTextAreaElement>(null)
    const id = useId()
    const ready = draft.trim() !== ''

    useEffect(() => {
        if (/Mac|iPhone|iPad/.test(navigator.platform)) setMod('⌘')
        field.current?.focus({ preventScroll: true })
    }, [])

    function send() {
        if (ready) onSend(draft.trim())
    }

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault()
                send()
            }}
        >
            <label className='block text-sm font-medium text-foreground' htmlFor={id}>
                {label}
            </label>
            <textarea
                className='mt-2 block w-full resize-none rounded-md border border-(--color-border-subtle) bg-(--color-page-bg) px-3 py-2 text-sm leading-5 text-foreground transition-colors duration-150 ease-out outline-none placeholder:text-muted-foreground focus:border-foreground/30'
                id={id}
                maxLength={500}
                onBlur={() => setHeld(false)}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                    setHeld(event.metaKey || event.ctrlKey)
                    if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return
                    event.preventDefault()
                    send()
                }}
                onKeyUp={(event) => setHeld(event.metaKey || event.ctrlKey)}
                placeholder='Where would you use it, or what is missing?'
                ref={field}
                rows={3}
                value={draft}
            />
            <div className='mt-3 flex items-center justify-between gap-3'>
                <p className='text-xs text-muted-foreground'>Only saved in this browser</p>
                <button
                    className='flex h-8 cursor-pointer items-center gap-2 rounded-md border border-(--color-border-subtle) bg-(--color-button-bg) pr-1.5 pl-3 text-xs font-medium text-foreground transition-[opacity,scale,background-color] duration-150 ease-out outline-none hover:bg-(--color-button-bg-hover) focus-visible:bg-(--color-button-bg-hover) active:scale-[0.97] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-(--color-button-bg)'
                    disabled={!ready}
                    type='submit'
                >
                    Save
                    <span className='flex gap-0.5'>
                        <KeyCap lit={held}>{mod}</KeyCap>
                        <KeyCap>↵</KeyCap>
                    </span>
                </button>
            </div>
        </form>
    )
}
