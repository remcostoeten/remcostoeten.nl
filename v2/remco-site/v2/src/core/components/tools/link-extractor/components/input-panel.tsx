'use client'

import { Eraser } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'

import { PasteButton } from '../../components/clipboard-buttons'
import type { ResizableHeight } from '../../components/resize-handle'
import type { LinkExtractorStore } from '../hooks/use-link-extractor-store'

type Props = {
    store: LinkExtractorStore
    resize: ResizableHeight
}

export function InputPanel({ store, resize }: Props) {
    const { input, setInput, clearInput, result } = store

    return (
        <section aria-label='Input' className='tool-panel flex min-w-0 flex-col p-[4px]'>
            <header className='flex h-9 items-center justify-between gap-2 border-b border-(--color-border-subtle) px-2'>
                <p className='text-xs text-muted-foreground tabular-nums'>
                    {result.inputLines} line{result.inputLines === 1 ? '' : 's'} · {input.length}{' '}
                    char
                    {input.length === 1 ? '' : 's'}
                </p>
                <div className='flex items-center gap-0.5'>
                    <PasteButton onPaste={setInput} />
                    <Button
                        variant='ghost'
                        size='sm'
                        className='h-7 w-7 p-0 text-muted-foreground hover:text-red-400'
                        aria-label='Clear input'
                        title='Clear input'
                        disabled={input === ''}
                        onClick={clearInput}
                    >
                        <Eraser aria-hidden className='size-3.5' />
                    </Button>
                </div>
            </header>

            <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                spellCheck={false}
                autoComplete='off'
                aria-label='Text to extract from'
                placeholder='Paste text, HTML, markdown or a wall of links…'
                ref={resize.measureRef}
                style={resize.style}
                className='h-80 w-full resize-none border-0 bg-transparent p-2 font-mono text-sm leading-relaxed focus-visible:outline-none'
            />

            <footer className='flex h-9 items-center border-t border-(--color-border-subtle) px-2 text-xs text-muted-foreground'>
                Everything runs in your browser, nothing is uploaded.
            </footer>
        </section>
    )
}
