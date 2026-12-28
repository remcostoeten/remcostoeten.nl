'use client'

import { useState } from 'react'

import { Check, Copy, Download } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { toast } from '@/core/components/tools/ui/toast'
import { cn } from '@/core/utils/cn'

import type { ResizableHeight } from '../../components/resize-handle'
import { useClipboard } from '../../hooks/use-clipboard'
import { useSettled } from '../../hooks/use-settled'
import { INITIAL_VISIBLE_LINES, VISIBLE_LINES_STEP } from '../constants'
import type { LinkExtractorStore } from '../hooks/use-link-extractor-store'
import type { Line } from '../types'
import { toHref } from '../utils/links'
import { OpenLinks } from './open-links'

function downloadText(text: string) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'extracted.txt'
    anchor.click()
    URL.revokeObjectURL(url)
}

type RowProps = {
    line: Line
    visited: boolean
    onOpen: (url: string) => void
}

function Row({ line, visited, onOpen }: RowProps) {
    const url = line.url
    if (url === null) {
        return <span className='break-words whitespace-pre-wrap'>{line.text}</span>
    }

    const at = line.text.indexOf(url)
    const before = line.text.slice(0, at)
    const after = line.text.slice(at + url.length)

    return (
        <span className='break-words whitespace-pre-wrap'>
            {before}
            <a
                href={toHref(url)}
                target='_blank'
                rel='noopener noreferrer'
                onClick={() => onOpen(url)}
                className={cn(
                    'underline underline-offset-2 transition-colors focus-visible:text-foreground focus-visible:decoration-foreground focus-visible:outline-none',
                    visited
                        ? 'text-muted-foreground decoration-(--color-border-subtle)'
                        : 'text-foreground decoration-(--color-border-subtle) hover:text-foreground'
                )}
            >
                {url}
            </a>
            {after}
        </span>
    )
}

type Props = {
    store: LinkExtractorStore
    resize: ResizableHeight
}

export function OutputPanel({ store, resize }: Props) {
    const { result, outputText, urls, openedUrls, markOpened, pending } = store
    const { copy, copiedKey } = useClipboard()
    const [visible, setVisible] = useState(INITIAL_VISIBLE_LINES)
    const [shownLines, setShownLines] = useState(result.lines)

    if (shownLines !== result.lines) {
        setShownLines(result.lines)
        setVisible(INITIAL_VISIBLE_LINES)
    }

    const summary = useSettled(
        result.lines.length === 0
            ? ''
            : `${result.lines.length} ${result.lines.length === 1 ? 'line' : 'lines'}, ${urls.length} ${urls.length === 1 ? 'link' : 'links'}`
    )
    const shown = result.lines.slice(0, visible)
    const hidden = result.lines.length - shown.length

    return (
        <section aria-label='Output' className='tool-panel flex min-w-0 flex-col p-[4px]'>
            <p role='status' className='sr-only'>
                {summary}
            </p>
            <header className='flex flex-wrap items-center justify-between gap-2 border-b border-(--color-border-subtle) px-2 py-1.5'>
                <p className='text-xs text-muted-foreground tabular-nums'>
                    {result.lines.length} line
                    {result.lines.length === 1 ? '' : 's'} · {urls.length} link
                    {urls.length === 1 ? '' : 's'} · {openedUrls.size} visited
                </p>
                <div className='flex items-center gap-0.5'>
                    <Button
                        variant='ghost'
                        size='sm'
                        className='h-7 w-7 p-0 text-muted-foreground hover:text-foreground'
                        aria-label='Copy output'
                        title='Copy output'
                        disabled={outputText === ''}
                        onClick={() => copy(outputText, 'output', 'Output copied')}
                    >
                        {copiedKey === 'output' ? (
                            <Check aria-hidden className='size-3.5' />
                        ) : (
                            <Copy aria-hidden className='size-3.5' />
                        )}
                    </Button>
                    <Button
                        variant='ghost'
                        size='sm'
                        className='h-7 w-7 p-0 text-muted-foreground hover:text-foreground'
                        aria-label='Download output as a text file'
                        title='Download output'
                        disabled={outputText === ''}
                        onClick={() => {
                            downloadText(outputText)
                            toast.success('Downloaded extracted.txt')
                        }}
                    >
                        <Download aria-hidden className='size-3.5' />
                    </Button>
                </div>
            </header>

            <div className='border-b border-(--color-border-subtle) px-2 py-1.5'>
                <OpenLinks store={store} />
            </div>

            <ol
                {...resize.area}
                className={cn(
                    'h-80 overflow-auto p-2 font-mono text-sm leading-relaxed transition-opacity',
                    pending && 'opacity-60'
                )}
            >
                {shown.map((line, index) => (
                    <li key={line.key} className='flex gap-3 px-1 hover:bg-muted/40'>
                        <span
                            aria-hidden
                            className='w-10 shrink-0 text-right text-xs leading-relaxed text-muted-foreground tabular-nums select-none'
                        >
                            {index + 1}
                        </span>
                        <Row
                            line={line}
                            visited={line.url !== null && openedUrls.has(line.url)}
                            onOpen={(url) => markOpened([url])}
                        />
                    </li>
                ))}

                {result.lines.length === 0 && (
                    <li className='px-1 text-sm text-muted-foreground'>
                        Nothing to show yet. Paste some text on the left.
                    </li>
                )}
            </ol>

            <footer className='flex h-9 items-center justify-between gap-2 border-t border-(--color-border-subtle) px-2 text-xs text-muted-foreground'>
                <span className='tabular-nums'>
                    {hidden > 0
                        ? `Showing ${shown.length} of ${result.lines.length}`
                        : 'All lines shown'}
                </span>
                {hidden > 0 && (
                    <Button
                        variant='ghost'
                        size='sm'
                        className='h-7 px-2 text-xs text-muted-foreground hover:text-foreground'
                        onClick={() => setVisible((count) => count + VISIBLE_LINES_STEP)}
                    >
                        Show {Math.min(hidden, VISIBLE_LINES_STEP)} more
                    </Button>
                )}
            </footer>
        </section>
    )
}
