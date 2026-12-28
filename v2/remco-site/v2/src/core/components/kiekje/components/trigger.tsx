'use client'
import { useEffect, useRef, useState, lazy, Suspense, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { loadReader, record } from '../utils/capture'
import type { Box } from '../utils/drawing'
import { loadStyles, snapshot } from '../utils/snapshot'

function loadEditor() {
    return import('./kiekje')
}

function preload() {
    void loadEditor()
    void loadStyles()
}

const Editor = lazy(loadEditor)
type Mode = 'region' | 'ocr' | 'color' | 'annotate' | 'record'
const labels = {
    region: 'Capture region',
    ocr: 'Copy text',
    color: 'Pick colour',
    annotate: 'Annotate',
    record: 'Record region'
}
const bar =
    'flex flex-wrap items-center gap-1 rounded-lg bg-[#080808] p-1.5 text-[13px] leading-5 text-neutral-300 shadow-lg [&_button]:cursor-pointer [&_button]:rounded-md [&_button]:px-3 [&_button]:py-1.5 [&_button]:hover:bg-white/10 [&_button]:focus-visible:bg-white/20'

function CaptureDialog({ children }: { children: ReactNode }) {
    const ref = useRef<HTMLDialogElement>(null)
    useEffect(() => {
        const dialog = ref.current
        dialog?.showModal()
        return () => dialog?.close()
    }, [])
    return (
        <dialog
            aria-label='Screen capture'
            className='m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-transparent'
            onCancel={(event) => event.preventDefault()}
            ref={ref}
        >
            {children}
        </dialog>
    )
}

type Props = {
    mode?: Mode
    children?: ReactNode
    className?: string
}

export function KiekjeTrigger({ mode, children, className }: Props) {
    const [frame, setFrame] = useState<Promise<HTMLCanvasElement>>()
    const [current, setCurrent] = useState<Mode>('region')
    const [notice, setNotice] = useState('')
    const [gallery, setGallery] = useState<string[]>([])
    const [open, setOpen] = useState(false)
    const [pin, setPin] = useState('')
    const [reading, setReading] = useState('')
    const [recording, setRecording] = useState<Box>()
    const stop = useRef<Awaited<ReturnType<typeof record>> | undefined>(undefined)
    const urls = useRef<string[]>([])
    const opener = useRef<HTMLElement>(null)
    useEffect(
        () => () => {
            stop.current?.(true)
            urls.current.forEach((url) => URL.revokeObjectURL(url))
        },
        []
    )
    useEffect(() => {
        if (!notice) return
        const timer = setTimeout(() => setNotice(''), 3500)
        return () => clearTimeout(timer)
    }, [notice])
    useEffect(() => {
        if (frame || recording) return
        opener.current?.focus({ preventScroll: true })
        opener.current = null
    }, [frame, recording])
    function start(next: Mode) {
        opener.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null
        setCurrent(next)
        setNotice('')
        setOpen(false)
        if (next === 'ocr') loadReader().catch(() => setNotice('Could not load the text reader.'))
        setFrame(snapshot())
    }
    function remember(blob: Blob, pinned = false) {
        const url = URL.createObjectURL(blob)
        urls.current.push(url)
        setGallery((list) => [url, ...list])
        if (pinned) setPin(url)
    }
    async function begin(box: Box) {
        setFrame(undefined)
        try {
            stop.current = await record(box, (blob) => {
                setRecording(undefined)
                if (!blob) {
                    setNotice('Recording failed')
                    return
                }
                const url = URL.createObjectURL(blob)
                urls.current.push(url)
                const a = document.createElement('a')
                a.href = url
                a.download = 'Kiekje.webm'
                a.click()
                setNotice('Recording downloaded')
            })
            setRecording(box)
        } catch (error) {
            setNotice(
                error instanceof DOMException && error.name === 'NotAllowedError'
                    ? 'Recording cancelled'
                    : 'Recording needs a browser that can share this tab'
            )
        }
    }
    return (
        <>
            {children ? (
                <button
                    className={className}
                    disabled={!!frame || !!recording}
                    onClick={() => start(mode ?? 'region')}
                    onFocus={preload}
                    onPointerEnter={preload}
                    type='button'
                >
                    {children}
                </button>
            ) : (
                <div className={bar}>
                    {(mode ? [mode] : (['region', 'ocr', 'color', 'record'] as Mode[])).map(
                        (item) => (
                            <button
                                type='button'
                                disabled={!!frame || !!recording}
                                key={item}
                                className={
                                    item === 'region'
                                        ? 'bg-[#fe5101] text-white hover:bg-orange-600!'
                                        : ''
                                }
                                onClick={() => start(item)}
                                onFocus={preload}
                                onPointerEnter={preload}
                            >
                                {labels[item]}
                            </button>
                        )
                    )}
                    {!!gallery.length && (
                        <button onClick={() => setOpen(!open)}>Gallery ({gallery.length})</button>
                    )}
                </div>
            )}
            {open && (
                <div className='flex flex-wrap gap-2' data-spoar-block=''>
                    {gallery.map((url) => (
                        <button key={url} title='Pin capture' onClick={() => setPin(url)}>
                            <img className='max-h-24 max-w-36' src={url} alt='Captured region' />
                        </button>
                    ))}
                </div>
            )}
            {(frame || notice || reading || pin || recording) &&
                createPortal(
                    <div data-kiekje-ui='' data-spoar-block=''>
                        {frame && (
                            <CaptureDialog>
                                <Suspense fallback={null}>
                                    <Editor
                                        session={{
                                            frame,
                                            mode: current,
                                            close: (msg) => {
                                                setFrame(undefined)
                                                setNotice(msg)
                                            },
                                            remember,
                                            read: setReading,
                                            record: (box) => void begin(box)
                                        }}
                                    />
                                </Suspense>
                            </CaptureDialog>
                        )}
                        {notice && (
                            <output className={'fixed right-5 bottom-5 z-[9998] ' + bar}>
                                {notice}
                            </output>
                        )}
                        {reading && (
                            <div
                                className={
                                    'fixed right-4 bottom-4 z-[9998] w-80 max-w-[90vw] ' + bar
                                }
                            >
                                <textarea
                                    aria-label='Recognised text'
                                    className='h-36 w-full p-2'
                                    value={reading}
                                    onChange={(e) => setReading(e.target.value)}
                                />
                                <button
                                    onClick={() =>
                                        navigator.clipboard.writeText(reading).then(
                                            () => {
                                                setReading('')
                                                setNotice('Text copied')
                                            },
                                            () => setNotice('Select the text to copy manually')
                                        )
                                    }
                                >
                                    Copy text
                                </button>
                                <button onClick={() => setReading('')}>Close</button>
                            </div>
                        )}
                        {pin && (
                            <div
                                className='fixed top-6 left-6 z-[9997] w-fit touch-none bg-black p-1 shadow-xl'
                                onPointerDown={(e) => {
                                    e.currentTarget.setPointerCapture(e.pointerId)
                                }}
                                onPointerMove={(e) => {
                                    const el = e.currentTarget
                                    if (el.hasPointerCapture(e.pointerId)) {
                                        el.style.left =
                                            Math.max(
                                                0,
                                                Math.min(
                                                    innerWidth - el.offsetWidth,
                                                    el.offsetLeft + e.movementX
                                                )
                                            ) + 'px'
                                        el.style.top =
                                            Math.max(
                                                0,
                                                Math.min(
                                                    innerHeight - el.offsetHeight,
                                                    el.offsetTop + e.movementY
                                                )
                                            ) + 'px'
                                    }
                                }}
                            >
                                <img
                                    draggable={false}
                                    src={pin}
                                    alt='Pinned capture'
                                    className='max-h-[60vh] max-w-[60vw]'
                                />
                                <button
                                    className='absolute top-1 right-1 rounded bg-black px-2 text-white'
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onClick={() => setPin('')}
                                >
                                    Close
                                </button>
                            </div>
                        )}
                        {recording && (
                            <>
                                <div
                                    className='pointer-events-none fixed z-[9996] outline outline-[#fe5101]'
                                    style={{
                                        left: recording.x,
                                        top: recording.y,
                                        width: recording.w,
                                        height: recording.h
                                    }}
                                />
                                <div
                                    className={
                                        'fixed left-1/2 z-[9998] -translate-x-1/2 ' +
                                        (recording.y + recording.h > innerHeight - 70
                                            ? 'top-4 '
                                            : 'bottom-4 ') +
                                        bar
                                    }
                                >
                                    <button onClick={() => stop.current?.()}>Stop recording</button>
                                </div>
                            </>
                        )}
                    </div>,
                    document.body
                )}
        </>
    )
}
