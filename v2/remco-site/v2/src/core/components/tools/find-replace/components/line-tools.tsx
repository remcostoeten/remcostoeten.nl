'use client'

import { useState } from 'react'

import { Braces, Database, ListOrdered, Merge, Split, TextCursorInput } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { Input } from '@/core/components/tools/ui/input'
import { toast } from '@/core/components/tools/ui/toast'

import type { FindReplaceStore } from '../hooks/use-find-replace-store'
import {
    addAffixes,
    joinLines,
    numberLines,
    splitToLines,
    toListLiteral,
    unescapeSeparator
} from '../utils/line-tools'

const ACTION_CLASSES = 'h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground'
const FIELD_CLASSES = 'h-7 w-28 px-2 font-mono text-xs'

type Props = {
    store: FindReplaceStore
}

export function LineTools({ store }: Props) {
    const { workspace, commitInput } = store
    const [prefix, setPrefix] = useState('')
    const [suffix, setSuffix] = useState('')
    const [separator, setSeparator] = useState(', ')

    function apply(label: string, transform: (text: string) => string) {
        if (workspace.input === '') {
            toast.info('Add some text first')
            return
        }
        const result = transform(workspace.input)
        if (result === workspace.input) {
            toast.info('Nothing to change')
            return
        }
        commitInput(result)
        toast.success(label)
    }

    return (
        <div role='group' aria-label='Line tools' className='tool-panel flex flex-col gap-2 p-2'>
            <div className='flex flex-wrap items-center gap-1'>
                <label className='sr-only' htmlFor='line-prefix'>
                    Prefix
                </label>
                <Input
                    id='line-prefix'
                    value={prefix}
                    onChange={(event) => setPrefix(event.target.value)}
                    placeholder='Prefix'
                    autoComplete='off'
                    spellCheck={false}
                    className={FIELD_CLASSES}
                />
                <label className='sr-only' htmlFor='line-suffix'>
                    Suffix
                </label>
                <Input
                    id='line-suffix'
                    value={suffix}
                    onChange={(event) => setSuffix(event.target.value)}
                    placeholder='Suffix'
                    autoComplete='off'
                    spellCheck={false}
                    className={FIELD_CLASSES}
                />
                <Button
                    variant='ghost'
                    size='sm'
                    className={ACTION_CLASSES}
                    disabled={prefix === '' && suffix === ''}
                    onClick={() =>
                        apply('Added to every line', (text) => addAffixes(text, prefix, suffix))
                    }
                >
                    <TextCursorInput aria-hidden className='size-3.5' />
                    Add to each line
                </Button>
            </div>

            <div className='flex flex-wrap items-center gap-1'>
                <label className='sr-only' htmlFor='line-separator'>
                    Separator, \n for a newline and \t for a tab
                </label>
                <Input
                    id='line-separator'
                    value={separator}
                    onChange={(event) => setSeparator(event.target.value)}
                    placeholder='Separator'
                    autoComplete='off'
                    spellCheck={false}
                    className={FIELD_CLASSES}
                />
                <Button
                    variant='ghost'
                    size='sm'
                    className={ACTION_CLASSES}
                    data-tip='Put every line after each other with the separator'
                    onClick={() =>
                        apply('Lines joined', (text) =>
                            joinLines(text, unescapeSeparator(separator))
                        )
                    }
                >
                    <Merge aria-hidden className='size-3.5' />
                    Join lines
                </Button>
                <Button
                    variant='ghost'
                    size='sm'
                    className={ACTION_CLASSES}
                    data-tip='Start a new line at every separator'
                    disabled={separator === ''}
                    onClick={() =>
                        apply('Split into lines', (text) =>
                            splitToLines(text, unescapeSeparator(separator))
                        )
                    }
                >
                    <Split aria-hidden className='size-3.5' />
                    Split into lines
                </Button>
            </div>

            <div className='flex flex-wrap items-center gap-1'>
                <Button
                    variant='ghost'
                    size='sm'
                    className={ACTION_CLASSES}
                    onClick={() => apply('Lines numbered', numberLines)}
                >
                    <ListOrdered aria-hidden className='size-3.5' />
                    Number lines
                </Button>
                <Button
                    variant='ghost'
                    size='sm'
                    className={ACTION_CLASSES}
                    data-tip='Lines to ["a", "b"]'
                    onClick={() =>
                        apply('Converted to an array', (text) => toListLiteral(text, 'js'))
                    }
                >
                    <Braces aria-hidden className='size-3.5' />
                    JS array
                </Button>
                <Button
                    variant='ghost'
                    size='sm'
                    className={ACTION_CLASSES}
                    data-tip="Lines to ('a', 'b')"
                    onClick={() =>
                        apply('Converted to an IN list', (text) => toListLiteral(text, 'sql'))
                    }
                >
                    <Database aria-hidden className='size-3.5' />
                    SQL IN list
                </Button>
            </div>
        </div>
    )
}
