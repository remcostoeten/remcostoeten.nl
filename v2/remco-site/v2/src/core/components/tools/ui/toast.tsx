'use client'

import { useEffect, useSyncExternalStore } from 'react'

type ToastTone = 'success' | 'error' | 'info' | 'warning'

type ToastOptions = {
    description?: string
}

type ToastEntry = {
    id: number
    tone: ToastTone
    message: string
    description?: string
    leaving?: boolean
}

const LIFETIME_MS = 3600
const EXIT_MS = 200
const MAX_VISIBLE = 3

let entries: readonly ToastEntry[] = []
let nextId = 1
let spoken = ''
let speakTimer = 0
const listeners = new Set<() => void>()

function emit() {
    for (const listener of listeners) listener()
}

function push(tone: ToastTone, message: string, options?: ToastOptions) {
    const entry = { id: nextId++, tone, message, description: options?.description }
    entries = [...entries, entry]
    emit()
    const staying = entries.filter((item) => !item.leaving)
    for (const item of staying.slice(0, -MAX_VISIBLE)) dismiss(item.id)
    return entry.id
}

function remove(id: number) {
    entries = entries.filter((entry) => entry.id !== id)
    emit()
}

function dismiss(id: number) {
    if (!entries.some((entry) => entry.id === id && !entry.leaving)) return
    entries = entries.map((entry) => (entry.id === id ? { ...entry, leaving: true } : entry))
    emit()
    window.setTimeout(() => remove(id), EXIT_MS)
}

/**
 * @name announce
 * @description Reads a short message to screen readers without showing it. The same message twice in a row is read twice.
 * @example announce('Copied')
 */
export function announce(message: string) {
    window.clearTimeout(speakTimer)
    spoken = ''
    emit()
    speakTimer = window.setTimeout(() => {
        spoken = message
        emit()
    }, 50)
}

function spokenSnapshot() {
    return spoken
}

function emptySpoken() {
    return ''
}

function stays(tone: ToastTone) {
    return tone === 'error' || tone === 'warning'
}

function isVisible(id: number) {
    return entries.some((entry) => entry.id === id && !entry.leaving)
}

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

function snapshot() {
    return entries
}

function emptySnapshot(): readonly ToastEntry[] {
    return []
}

/**
 * @name toast
 * @description Queues a short status message for the tool's live region. Success and info messages clear themselves after a few seconds; errors and warnings stay until dismissed or Escape.
 * @example toast.success("Copied to clipboard")
 */
export const toast = {
    success: (message: string, options?: ToastOptions) => push('success', message, options),
    error: (message: string, options?: ToastOptions) => push('error', message, options),
    info: (message: string, options?: ToastOptions) => push('info', message, options),
    warning: (message: string, options?: ToastOptions) => push('warning', message, options),
    dismiss,
    isVisible
}

const toneDot: Record<ToastTone, string> = {
    success: 'bg-emerald-400',
    error: 'bg-red-400',
    info: 'bg-sky-400',
    warning: 'bg-amber-400'
}

type ItemProps = {
    entry: ToastEntry
}

function ToastItem({ entry }: ItemProps) {
    useEffect(() => {
        if (stays(entry.tone)) return
        const timer = window.setTimeout(() => dismiss(entry.id), LIFETIME_MS)
        return () => window.clearTimeout(timer)
    }, [entry.id, entry.tone])

    return (
        <li
            className='group/toast grid grid-rows-[1fr] transition-[grid-template-rows,opacity,translate] duration-300 ease-(--ease-out-quint) data-leaving:translate-y-2 data-leaving:grid-rows-[0fr] data-leaving:opacity-0 data-leaving:duration-200 motion-reduce:translate-none! starting:grid-rows-[0fr] starting:opacity-0'
            data-leaving={entry.leaving ? '' : undefined}
        >
            <div className='min-h-0'>
                <div className='pt-2'>
                    <div className='pointer-events-auto flex items-start gap-2.5 rounded-sm border border-(--color-border-subtle) bg-(--color-card-bg) px-3 py-2.5 text-xs text-foreground shadow-lg group-data-leaving/toast:pointer-events-none'>
                        <span
                            aria-hidden='true'
                            className={`mt-1 size-1.5 shrink-0 rounded-full ${toneDot[entry.tone]}`}
                        />
                        <span className='min-w-0 grow'>
                            <span className='block'>{entry.message}</span>
                            {entry.description ? (
                                <span className='mt-0.5 block text-muted-foreground'>
                                    {entry.description}
                                </span>
                            ) : null}
                        </span>
                        <button
                            aria-label='Dismiss message'
                            className='-mr-1 cursor-pointer rounded-sm px-1 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground'
                            onClick={() => dismiss(entry.id)}
                            type='button'
                        >
                            ×
                        </button>
                    </div>
                </div>
            </div>
        </li>
    )
}

export function ToolToaster() {
    const items = useSyncExternalStore(subscribe, snapshot, emptySnapshot)
    const message = useSyncExternalStore(subscribe, spokenSnapshot, emptySpoken)

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Escape') return
            for (const entry of entries) if (stays(entry.tone)) dismiss(entry.id)
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [])

    return (
        <>
            <p role='status' className='sr-only'>
                {message}
            </p>
            <ol
                aria-live='polite'
                className='pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(320px,calc(100vw-2rem))] flex-col'
            >
                {items.map((entry) => (
                    <ToastItem entry={entry} key={entry.id} />
                ))}
            </ol>
        </>
    )
}
