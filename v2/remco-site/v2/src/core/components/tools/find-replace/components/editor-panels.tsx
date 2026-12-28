'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'

import { ArrowLeftRight, Download, Eraser, Printer, Upload } from 'lucide-react'

import { plural } from '@/core/components/tools/shared/plural'
import { Button } from '@/core/components/tools/ui/button'
import { toast } from '@/core/components/tools/ui/toast'
import { cn } from '@/core/utils/cn'

import { CopyButton, PasteButton } from '../../components/clipboard-buttons'
import { ResizeHandle, useResizableHeight } from '../../components/resize-handle'
import { useClipboard } from '../../hooks/use-clipboard'
import { ACCEPT_ATTRIBUTE, HIGHLIGHT_CHAR_LIMIT } from '../constants'
import { readTextFile, useFileDrop } from '../hooks/use-file-drop'
import type { FindReplaceStore } from '../hooks/use-find-replace-store'
import { downloadText, printText } from '../utils/export'

const EDITOR_TEXT_CLASSES =
    'w-full h-full resize-none border-0 bg-transparent p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words focus-visible:outline-none'

function PanelAction({
    label,
    onClick,
    disabled,
    last,
    children
}: {
    label: string
    onClick: () => void
    disabled?: boolean
    last?: boolean
    children: ReactNode
}) {
    return (
        <Button
            variant='ghost'
            size='sm'
            className='size-7 p-0 text-muted-foreground hover:text-foreground'
            tip={label}
            tipAlign={last ? 'end' : undefined}
            disabled={disabled}
            onClick={onClick}
        >
            {children}
        </Button>
    )
}

function countLines(text: string): number {
    if (text === '') return 0
    let lines = 1
    for (let index = 0; index < text.length; index += 1) {
        if (text.charCodeAt(index) === 10) lines += 1
    }
    return lines
}

type Props = {
    store: FindReplaceStore
}

export function EditorPanels({ store }: Props) {
    const {
        workspace,
        matches,
        matchedInput,
        currentMatchIndex,
        displayedOutput,
        setInput,
        commitInput,
        swapPanels
    } = store

    const inputRef = useRef<HTMLTextAreaElement>(null)
    const overlayRef = useRef<HTMLDivElement>(null)
    const currentMarkRef = useRef<HTMLElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const splitRef = useRef<HTMLDivElement>(null)
    const inputPanelRef = useRef<HTMLElement>(null)
    const outputPanelRef = useRef<HTMLElement>(null)
    const [splitPercent, setSplitPercent] = useState(50)

    const resize = useResizableHeight()
    const clipboard = useClipboard()
    const hasInput = workspace.input !== ''
    const [settled, setSettled] = useState(false)
    const [previousHasInput, setPreviousHasInput] = useState(hasInput)
    const [enterOutput, setEnterOutput] = useState(false)

    if (previousHasInput !== hasInput) {
        setPreviousHasInput(hasInput)
        setEnterOutput(hasInput && settled)
    }

    useEffect(() => {
        if (store.hydrated) setSettled(true)
    }, [store.hydrated])
    const highlightingEnabled = matchedInput.length <= HIGHLIGHT_CHAR_LIMIT && matches.length > 0

    const handleFileResult = useCallback(
        (result: Awaited<ReturnType<typeof readTextFile>>) => {
            if (!result.ok) {
                toast.error(result.error)
                return
            }
            commitInput(result.content)
            toast.success(`Loaded “${result.name}”`)
        },
        [commitInput]
    )

    const { dragging, dropProps } = useFileDrop(handleFileResult)

    const segments = useMemo(() => {
        if (!highlightingEnabled) return null
        const nodes: ReactNode[] = []
        let cursor = 0
        matches.forEach((match, index) => {
            if (match.start > cursor) {
                nodes.push(matchedInput.slice(cursor, match.start))
            }
            const isCurrent = index === currentMatchIndex
            nodes.push(
                <mark
                    key={index}
                    ref={isCurrent ? currentMarkRef : undefined}
                    className={cn(
                        'rounded-[2px] bg-brand-400/25 text-transparent',
                        isCurrent && 'bg-brand-400/70'
                    )}
                >
                    {matchedInput.slice(match.start, match.end) || '​'}
                </mark>
            )
            cursor = match.end
        })
        if (cursor < matchedInput.length) {
            nodes.push(matchedInput.slice(cursor))
        }
        return nodes
    }, [highlightingEnabled, matchedInput, matches, currentMatchIndex])

    useEffect(() => {
        const mark = currentMarkRef.current
        const textarea = inputRef.current
        if (!mark || !textarea) return
        const target = mark.offsetTop - textarea.clientHeight / 2 + mark.offsetHeight / 2
        textarea.scrollTop = Math.max(0, target)
        if (overlayRef.current) {
            overlayRef.current.scrollTop = textarea.scrollTop
        }
    }, [currentMatchIndex, segments])

    const syncOverlayScroll = useCallback(() => {
        if (!overlayRef.current || !inputRef.current) return
        overlayRef.current.scrollTop = inputRef.current.scrollTop
        overlayRef.current.scrollLeft = inputRef.current.scrollLeft
    }, [])

    function handleOutputCopyShortcut(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (!(event.key === 'c' && (event.ctrlKey || event.metaKey))) return
        const target = event.currentTarget
        if (target.selectionStart !== target.selectionEnd) return
        event.preventDefault()
        void clipboard.copy(displayedOutput, 'output', 'Output copied to clipboard')
    }

    function startDividerDrag(event: PointerEvent<HTMLDivElement>) {
        event.preventDefault()
        const container = splitRef.current
        if (!container) return
        const rect = container.getBoundingClientRect()
        let next: number | null = null

        const handleMove = (moveEvent: globalThis.PointerEvent) => {
            const percent = ((moveEvent.clientX - rect.left) / rect.width) * 100
            next = Math.min(80, Math.max(20, percent))
            if (inputPanelRef.current) inputPanelRef.current.style.flexBasis = `${next}%`
            if (outputPanelRef.current) outputPanelRef.current.style.flexBasis = `${100 - next}%`
        }
        const handleUp = () => {
            window.removeEventListener('pointermove', handleMove)
            window.removeEventListener('pointerup', handleUp)
            window.removeEventListener('pointercancel', handleUp)
            if (next !== null) setSplitPercent(next)
        }
        window.addEventListener('pointermove', handleMove)
        window.addEventListener('pointerup', handleUp)
        window.addEventListener('pointercancel', handleUp)
    }

    function handleDividerKeys(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key === 'ArrowLeft') {
            event.preventDefault()
            setSplitPercent((value) => Math.max(20, value - 5))
        }
        if (event.key === 'ArrowRight') {
            event.preventDefault()
            setSplitPercent((value) => Math.min(80, value + 5))
        }
        if (event.key === 'Home') {
            event.preventDefault()
            setSplitPercent(50)
        }
    }

    return (
        <div className='tool-panel flex flex-col p-[4px]'>
            <div ref={splitRef} className='flex flex-col @3xl:flex-row @3xl:items-stretch'>
                <section
                    ref={inputPanelRef}
                    aria-label='Original input'
                    className='relative flex min-w-0 flex-col'
                    style={{ flexBasis: hasInput ? `${splitPercent}%` : '100%' }}
                    {...dropProps}
                >
                    <header className='flex items-center justify-between border-b border-(--color-border-subtle) px-3 py-1'>
                        <h2 className='font-mono text-[11px] text-muted-foreground'>Input</h2>
                        <div className='flex items-center gap-0.5'>
                            <PasteButton onPaste={commitInput} />
                            <PanelAction
                                label='Upload a text file'
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload aria-hidden className='size-3.5' />
                            </PanelAction>
                            <CopyButton
                                text={workspace.input}
                                label='Copy input'
                                disabled={workspace.input === ''}
                            />
                            <PanelAction
                                last
                                label='Clear input'
                                disabled={workspace.input === ''}
                                onClick={() => {
                                    commitInput('')
                                    toast.success('Input cleared')
                                }}
                            >
                                <Eraser aria-hidden className='size-3.5' />
                            </PanelAction>
                        </div>
                    </header>

                    <div {...resize.area} className='relative h-56 grow @3xl:h-72'>
                        {highlightingEnabled && (
                            <div
                                ref={overlayRef}
                                aria-hidden
                                className='pointer-events-none absolute inset-0 overflow-hidden p-3 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap text-transparent'
                            >
                                {segments}
                                {'\n'}
                            </div>
                        )}
                        <textarea
                            ref={inputRef}
                            value={workspace.input}
                            onChange={(event) => setInput(event.target.value)}
                            onScroll={syncOverlayScroll}
                            aria-label='Original text'
                            placeholder='Paste text here, press Ctrl+V anywhere on the page, drop a file, or use the paste button above…'
                            spellCheck={false}
                            className={cn(EDITOR_TEXT_CLASSES, 'absolute inset-0')}
                        />
                        {dragging && (
                            <div className='absolute inset-0 z-10 flex items-center justify-center border-2 border-dashed border-brand-400 bg-background/80'>
                                <p className='text-sm text-foreground'>Drop file to load it</p>
                            </div>
                        )}
                    </div>

                    <footer className='flex items-center justify-between border-t border-(--color-border-subtle) px-3 py-1.5 font-mono text-[11px] text-muted-foreground tabular-nums'>
                        <span>
                            {plural(workspace.input.length, 'char')} ·{' '}
                            {plural(countLines(workspace.input), 'line')}
                        </span>
                        <span>
                            {matches.length > 0 &&
                                `${matches.length.toLocaleString()} match${matches.length === 1 ? '' : 'es'}`}
                        </span>
                    </footer>

                    <input
                        ref={fileInputRef}
                        type='file'
                        accept={ACCEPT_ATTRIBUTE}
                        className='sr-only'
                        aria-label='Upload a text file'
                        onChange={(event) => {
                            const file = event.target.files?.[0]
                            if (file) void readTextFile(file).then(handleFileResult)
                            event.target.value = ''
                        }}
                    />
                </section>

                {hasInput && (
                    <>
                        <div
                            role='separator'
                            aria-orientation='vertical'
                            aria-label='Resize editor panels'
                            aria-valuenow={Math.round(splitPercent)}
                            aria-valuemin={20}
                            aria-valuemax={80}
                            tabIndex={0}
                            onPointerDown={startDividerDrag}
                            onKeyDown={handleDividerKeys}
                            className='hidden w-1 shrink-0 cursor-col-resize bg-border/50 transition-colors hover:bg-brand-400/60 focus-visible:bg-brand-400 focus-visible:outline-none @3xl:block'
                        />

                        <section
                            ref={outputPanelRef}
                            aria-label='Output'
                            className={cn(
                                'flex min-w-0 flex-col border-t border-(--color-border-subtle) @3xl:border-t-0',
                                enterOutput && 'fr-output-enter'
                            )}
                            style={{ flexBasis: `${100 - splitPercent}%` }}
                        >
                            <header className='flex items-center justify-between border-b border-(--color-border-subtle) px-3 py-1'>
                                <h2 className='font-mono text-[11px] text-muted-foreground'>
                                    Output
                                    {store.previewCount !== null && (
                                        <span className='ml-2'>
                                            {workspace.options.extract
                                                ? 'extracted'
                                                : 'live preview'}{' '}
                                            · {store.previewCount}{' '}
                                            {workspace.options.extract ? 'match' : 'replacement'}
                                            {store.previewCount === 1
                                                ? ''
                                                : workspace.options.extract
                                                  ? 'es'
                                                  : 's'}
                                        </span>
                                    )}
                                </h2>
                                <div className='flex items-center gap-0.5'>
                                    <CopyButton
                                        text={displayedOutput}
                                        label='Copy output'
                                        disabled={displayedOutput === ''}
                                    />
                                    <PanelAction
                                        label='Download as .txt'
                                        disabled={displayedOutput === ''}
                                        onClick={() => {
                                            downloadText('output.txt', displayedOutput)
                                            toast.success('Download started')
                                        }}
                                    >
                                        <Download aria-hidden className='size-3.5' />
                                    </PanelAction>
                                    <PanelAction
                                        label='Print output'
                                        disabled={displayedOutput === ''}
                                        onClick={() => {
                                            if (!printText('Output', displayedOutput))
                                                toast.error('Allow pop-ups for this site to print')
                                        }}
                                    >
                                        <Printer aria-hidden className='size-3.5' />
                                    </PanelAction>
                                    <PanelAction
                                        last
                                        label='Use output as input'
                                        disabled={displayedOutput === ''}
                                        onClick={() => {
                                            swapPanels()
                                            toast.success('Panels swapped')
                                        }}
                                    >
                                        <ArrowLeftRight aria-hidden className='size-3.5' />
                                    </PanelAction>
                                </div>
                            </header>

                            <div {...resize.area} className='relative h-56 grow @3xl:h-72'>
                                <textarea
                                    readOnly
                                    value={displayedOutput}
                                    onKeyDown={handleOutputCopyShortcut}
                                    aria-label='Transformed output. Press Ctrl+C to copy everything.'
                                    placeholder='The result appears here as you type a search…'
                                    spellCheck={false}
                                    className={cn(
                                        EDITOR_TEXT_CLASSES,
                                        'absolute inset-0 text-muted-foreground focus-visible:bg-foreground/5'
                                    )}
                                />
                            </div>

                            <footer className='flex items-center justify-between border-t border-(--color-border-subtle) px-3 py-1.5 font-mono text-[11px] text-muted-foreground tabular-nums'>
                                <span>
                                    {plural(displayedOutput.length, 'char')} ·{' '}
                                    {plural(countLines(displayedOutput), 'line')}
                                </span>
                            </footer>
                        </section>
                    </>
                )}
            </div>
            <ResizeHandle resize={resize} label='Resize the editors' />
        </div>
    )
}
