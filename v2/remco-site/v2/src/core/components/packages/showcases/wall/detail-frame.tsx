'use client'

import { useId, useRef } from 'react'

import { cn } from '@/core/utils/cn'

import { CodePane } from './code-pane'
import type { SymbolDoc } from './hover-card'
import { KeyCap } from './key-cap'

type Props = {
    side: 'left' | 'right'
    still: boolean
    editing: boolean
    onEditingChange: (editing: boolean) => void
    onClose: () => void
    onReset?: () => void
    favorite?: React.ReactNode
    code: string
    prompt: string
    docs: ReadonlyMap<string, SymbolDoc>
    language?: string
    switched?: boolean
    editor: React.ReactNode
    previewClassName?: string
    previewRef?: React.Ref<HTMLDivElement>
    children: React.ReactNode
}

const textButton =
    'cursor-pointer font-mono text-[11px] outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:text-foreground after:absolute after:-inset-x-2 after:-inset-y-3.5'

const slideClass =
    'transition-[translate] duration-400 ease-(--ease-out-quint) delay-100 motion-reduce:transition-none'

/**
 * @name DetailFrame
 * @description Opened tile of a wall: the preview on the side of the clicked tile, the code on the other side and the prop editor below.
 * @example
 * <DetailFrame code={code} docs={docs} editor={editor} {...panel}>{preview}</DetailFrame>
 */
export function DetailFrame({
    side,
    still,
    editing,
    onEditingChange,
    onClose,
    onReset,
    favorite,
    code,
    prompt,
    docs,
    language,
    switched,
    editor,
    previewClassName,
    previewRef,
    children
}: Props) {
    const editorId = useId()
    const editRef = useRef<HTMLButtonElement>(null)

    function reset() {
        editRef.current?.focus({ preventScroll: true })
        onReset?.()
    }

    const codeLeft = side === 'right'
    const slide = !still && slideClass

    return (
        <div className='col-span-full min-w-0 border-r border-b border-(--color-border-subtle)'>
            <div
                className={cn(
                    'grid overflow-hidden',
                    codeLeft ? 'sm:grid-cols-[59fr_41fr]' : 'sm:grid-cols-[41fr_59fr]'
                )}
            >
                <div className={cn('flex min-w-0 flex-col', codeLeft && 'sm:order-2')}>
                    <div
                        className={cn(
                            'relative flex flex-1 items-center py-8',
                            previewClassName,
                            slide,
                            codeLeft
                                ? 'sm:in-data-[state=warm]:-translate-x-1/2 sm:starting:-translate-x-1/2'
                                : 'sm:in-data-[state=warm]:translate-x-1/2 sm:starting:translate-x-1/2'
                        )}
                        ref={previewRef}
                    >
                        {children}
                        <button
                            className={cn(
                                'absolute top-4 text-muted-foreground',
                                textButton,
                                codeLeft ? 'right-5' : 'left-5'
                            )}
                            data-close=''
                            onClick={onClose}
                            type='button'
                        >
                            Close
                        </button>
                    </div>
                    <div className='flex h-11 shrink-0 items-center gap-5 border-t border-(--color-border-subtle) px-5'>
                        <button
                            aria-controls={editorId}
                            aria-expanded={editing}
                            className={cn(
                                'relative flex items-center gap-2.5',
                                textButton,
                                editing ? 'text-foreground' : 'text-muted-foreground'
                            )}
                            data-edit=''
                            onClick={() => onEditingChange(!editing)}
                            ref={editRef}
                            type='button'
                        >
                            {editing ? 'Done editing' : 'Edit props'}
                            <KeyCap>E</KeyCap>
                        </button>
                        {onReset ? (
                            <button
                                className={`relative text-muted-foreground ${textButton}`}
                                onClick={reset}
                                type='button'
                            >
                                Reset
                            </button>
                        ) : null}
                        {favorite}
                    </div>
                </div>
                {editing ? (
                    <div className='min-w-0 sm:order-3 sm:col-span-2' data-editor='' id={editorId}>
                        {editor}
                    </div>
                ) : null}
                <CodePane
                    className={cn(
                        'max-sm:border-t',
                        slide,
                        codeLeft
                            ? 'sm:border-r sm:in-data-[state=warm]:-translate-x-full sm:starting:-translate-x-full'
                            : 'sm:border-l sm:in-data-[state=warm]:translate-x-full sm:starting:translate-x-full'
                    )}
                    code={code}
                    prompt={prompt}
                    docs={docs}
                    language={language}
                    switched={switched}
                />
            </div>
        </div>
    )
}
