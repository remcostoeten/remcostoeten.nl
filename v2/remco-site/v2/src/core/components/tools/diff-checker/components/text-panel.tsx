'use client'

import { useRef } from 'react'
import type { ReactNode } from 'react'

import { Eraser, Upload } from 'lucide-react'

import { plural } from '@/core/components/tools/shared/plural'
import { Button } from '@/core/components/tools/ui/button'
import { toast } from '@/core/components/tools/ui/toast'
import { cn } from '@/core/utils/cn'

import { CopyButton, PasteButton } from '../../components/clipboard-buttons'
import type { ResizableHeight } from '../../components/resize-handle'
import { ACCEPT_ATTRIBUTE } from '../../find-replace/constants'
import { readTextFile, useFileDrop } from '../../find-replace/hooks/use-file-drop'

const TEXTAREA_CLASSES =
    'w-full h-full resize-none border-0 bg-transparent p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words focus-visible:outline-none focus-visible:bg-(--color-project-card-inner) transition-colors duration-200'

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
    label: string
    value: string
    onChange: (text: string) => void
    resize: ResizableHeight
    measure?: boolean
}

export function TextPanel({ label, value, onChange, resize, measure }: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null)

    const { dragging, dropProps } = useFileDrop((result) => {
        if (!result.ok) {
            toast.error(result.error)
            return
        }
        onChange(result.content)
        toast.success(`Loaded “${result.name}”`)
    })

    return (
        <section aria-label={label} className='relative flex min-w-0 flex-col' {...dropProps}>
            <header className='flex items-center justify-between border-b border-(--color-border-subtle) px-3 py-1'>
                <h3 className='font-mono text-[11px] text-muted-foreground'>{label}</h3>
                <div className='flex items-center gap-0.5'>
                    <PasteButton onPaste={onChange} />
                    <PanelAction
                        label='Upload a text file'
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Upload aria-hidden className='size-3.5' />
                    </PanelAction>
                    <CopyButton
                        text={value}
                        label={`Copy ${label.toLowerCase()}`}
                        disabled={value === ''}
                    />
                    <PanelAction
                        last
                        label={`Clear ${label.toLowerCase()}`}
                        disabled={value === ''}
                        onClick={() => onChange('')}
                    >
                        <Eraser aria-hidden className='size-3.5' />
                    </PanelAction>
                </div>
            </header>

            <div
                ref={measure ? resize.measureRef : undefined}
                style={resize.style}
                className='relative h-40 grow @3xl:h-64'
            >
                <textarea
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    aria-label={label}
                    placeholder='Paste text here, drop a file, or use the paste button above…'
                    spellCheck={false}
                    className={cn(TEXTAREA_CLASSES, 'absolute inset-0')}
                />
                {dragging && (
                    <div className='absolute inset-0 z-10 flex items-center justify-center border-2 border-dashed border-brand-400 bg-background/80'>
                        <p className='text-sm text-foreground'>Drop file to load it</p>
                    </div>
                )}
            </div>

            <footer className='flex items-center justify-between border-t border-(--color-border-subtle) px-3 py-1.5 font-mono text-[11px] text-muted-foreground tabular-nums'>
                <span>
                    {plural(value.length, 'char')} · {plural(countLines(value), 'line')}
                </span>
            </footer>

            <input
                ref={fileInputRef}
                type='file'
                accept={ACCEPT_ATTRIBUTE}
                className='sr-only'
                aria-label={`Upload a text file into ${label}`}
                onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) {
                        void readTextFile(file).then((result) => {
                            if (!result.ok) {
                                toast.error(result.error)
                                return
                            }
                            onChange(result.content)
                            toast.success(`Loaded “${result.name}”`)
                        })
                    }
                    event.target.value = ''
                }}
            />
        </section>
    )
}
