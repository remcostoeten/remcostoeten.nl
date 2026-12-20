'use client'

import { useEffect, useState } from 'react'

const seenKey = 'preview-banner-seen'

function readSeen() {
    try {
        return sessionStorage.getItem(seenKey) === '1'
    } catch {
        return false
    }
}

function markSeen() {
    try {
        sessionStorage.setItem(seenKey, '1')
    } catch {
        return
    }
}

export function forgetSeen() {
    try {
        sessionStorage.removeItem(seenKey)
    } catch {
        return
    }
}

function useBannerState() {
    const [open, setOpen] = useState(true)
    const [calm, setCalm] = useState(false)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        let frame = 0
        if (readSeen()) {
            setCalm(true)
            setOpen(false)
            frame = requestAnimationFrame(() => {
                frame = requestAnimationFrame(() => setReady(true))
            })
            return () => cancelAnimationFrame(frame)
        }
        markSeen()
        setReady(true)
        const timer = setTimeout(() => setOpen(false), 3200)
        return () => clearTimeout(timer)
    }, [])

    return { calm, open, ready }
}

function Label() {
    return (
        <>
            <span
                aria-hidden='true'
                className='relative size-1.5 shrink-0 rounded-full bg-foreground'
            >
                <span className='absolute inset-0 animate-[pb-ping_900ms_var(--ease-out-quint)_1700ms_both] rounded-full bg-foreground' />
            </span>
            <span className='text-foreground'>Preview</span>
            <span className='pb-rest'>
                <span className='overflow-hidden whitespace-nowrap text-muted-foreground'>
                    <span aria-hidden='true' className='px-1.5 text-[#525252]'>
                        /
                    </span>
                    New site, work in progress
                </span>
            </span>
        </>
    )
}

type NotchProps = {
    className: string
    children: React.ReactNode
}

function Notch({ className, children }: NotchProps) {
    const { calm, open, ready } = useBannerState()

    return (
        <div
            aria-label='New site preview, work in progress'
            className={`pb-notch fixed left-1/2 flex -translate-x-1/2 items-center font-jetbrains_mono text-[10px] leading-none tracking-[0.06em] uppercase outline-none ${className}`}
            data-calm={calm ? '' : undefined}
            data-open={open ? '' : undefined}
            data-ready={ready ? '' : undefined}
            role='status'
            tabIndex={0}
        >
            {children}
        </div>
    )
}

export function Tab() {
    return (
        <Notch className='pb-shine top-[39px] z-[39] h-6 animate-[pb-unfold_380ms_var(--ease-out-quint)_400ms_backwards] overflow-hidden rounded-b-md border-x border-b border-(--color-border-subtle) bg-(--color-page-bg) px-2.5'>
            <span className='flex animate-[pb-drop-in_380ms_var(--ease-out-quint)_480ms_backwards] items-center gap-2'>
                <Label />
            </span>
        </Notch>
    )
}

export function Slot() {
    return (
        <Notch className='top-0 z-[41] h-10 animate-[pb-fade_400ms_var(--ease-out-quint)_400ms_backwards] gap-2 px-2'>
            <Label />
        </Notch>
    )
}

export function Band() {
    return (
        <Notch className='pb-hatch top-[39px] z-[39] h-6 animate-[pb-slide_450ms_var(--ease-out-quint)_400ms_backwards] border-x border-b border-(--color-border-subtle) px-3'>
            <span className='flex items-center gap-2 bg-(--color-page-bg) px-1.5 py-1'>
                <Label />
            </span>
        </Notch>
    )
}
