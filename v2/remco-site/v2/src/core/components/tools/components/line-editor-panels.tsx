'use client'

import type { ReactNode } from 'react'

import { ArrowLeft, Eraser } from 'lucide-react'

import { plural } from '@/core/components/tools/shared/plural'
import { Button } from '@/core/components/tools/ui/button'
import { toast } from '@/core/components/tools/ui/toast'
import { cn } from '@/core/utils/cn'

import { useSettled } from '../hooks/use-settled'
import { splitLines } from '../remove-duplicate-lines/utils/remove-duplicate-lines'
import { CopyButton, PasteButton } from './clipboard-buttons'
import { ResizeHandle, useResizableHeight } from './resize-handle'

const TEXTAREA_CLASSES =
    'absolute inset-0 h-full w-full resize-none border-0 bg-transparent p-3 font-mono text-sm leading-relaxed whitespace-pre break-normal focus-visible:outline-none'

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

function Counts({ text, children }: { text: string; children?: ReactNode }) {
    return (
        <footer className='flex items-center justify-between gap-3 border-t border-(--color-border-subtle) px-3 py-1.5 font-mono text-[11px] text-muted-foreground tabular-nums'>
            <span>
                {plural(text.length, 'char')} · {plural(splitLines(text).lines.length, 'line')}
            </span>
            {children && <span className='truncate'>{children}</span>}
        </footer>
    )
}

type Props = {
    input: string
    output: string
    onInputChange: (value: string) => void
    inputPlaceholder: string
    outputPlaceholder: string
    outputStatus?: ReactNode
}

/**
 * @name LineEditorPanels
 * @description Side-by-side input and read-only output editors for line based text tools, with clear, copy and use-output-as-input actions and character and line counts.
 * @example <LineEditorPanels input={input} output={output} onInputChange={setInput} inputPlaceholder="Paste lines" outputPlaceholder="Result" />
 */
export function LineEditorPanels({
    input,
    output,
    onInputChange,
    inputPlaceholder,
    outputPlaceholder,
    outputStatus
}: Props) {
    const resize = useResizableHeight()
    const summary = useSettled(
        output === ''
            ? ''
            : [`${plural(splitLines(output).lines.length, 'line')} in output`, outputStatus]
                  .filter((part) => typeof part === 'string')
                  .join(', ')
    )

    return (
        <div className='tool-panel flex flex-col p-[4px]'>
            <div className='grid grid-cols-1 divide-y divide-(--color-border-subtle) @3xl:grid-cols-2 @3xl:divide-x @3xl:divide-y-0'>
                <section aria-label='Input' className='flex min-w-0 flex-col'>
                    <header className='flex items-center justify-between border-b border-(--color-border-subtle) px-3 py-1'>
                        <h2 className='font-mono text-[11px] text-muted-foreground'>Input</h2>
                        <div className='flex items-center gap-0.5'>
                            <PasteButton onPaste={onInputChange} />
                            <PanelAction
                                last
                                label='Clear input'
                                disabled={input === ''}
                                onClick={() => {
                                    onInputChange('')
                                    toast.success('Input cleared')
                                }}
                            >
                                <Eraser aria-hidden className='size-3.5' />
                            </PanelAction>
                        </div>
                    </header>
                    <div {...resize.area} className='relative h-56 grow @3xl:h-72'>
                        <textarea
                            value={input}
                            onChange={(event) => onInputChange(event.target.value)}
                            aria-label='Input text'
                            placeholder={inputPlaceholder}
                            spellCheck={false}
                            className={TEXTAREA_CLASSES}
                        />
                    </div>
                    <Counts text={input} />
                </section>

                <section aria-label='Output' className='flex min-w-0 flex-col'>
                    <header className='flex items-center justify-between border-b border-(--color-border-subtle) px-3 py-1'>
                        <h2 className='font-mono text-[11px] text-muted-foreground'>Output</h2>
                        <div className='flex items-center gap-0.5'>
                            <CopyButton
                                text={output}
                                label='Copy output'
                                disabled={output === ''}
                            />
                            <PanelAction
                                last
                                label='Use output as input'
                                disabled={output === '' || output === input}
                                onClick={() => {
                                    onInputChange(output)
                                    toast.success('Output moved to input')
                                }}
                            >
                                <ArrowLeft aria-hidden className='size-3.5' />
                            </PanelAction>
                        </div>
                    </header>
                    <div {...resize.area} className='relative h-56 grow @3xl:h-72'>
                        <textarea
                            readOnly
                            value={output}
                            aria-label='Output text'
                            placeholder={outputPlaceholder}
                            spellCheck={false}
                            className={cn(
                                TEXTAREA_CLASSES,
                                'text-muted-foreground focus-visible:bg-foreground/5'
                            )}
                        />
                    </div>
                    <Counts text={output}>{outputStatus}</Counts>
                </section>
            </div>
            <ResizeHandle resize={resize} label='Resize the editors' />
            <p role='status' className='sr-only'>
                {summary}
            </p>
        </div>
    )
}
