'use client'

import { forwardRef } from 'react'

import { ChevronDown, ChevronUp, ListFilter } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { toast } from '@/core/components/tools/ui/toast'

import { PasteButton } from '../../components/clipboard-buttons'
import type { FindReplaceStore } from '../hooks/use-find-replace-store'
import { getLineAndColumn } from '../utils/search'
import { OptionToggle } from './option-toggle'

const FIELD_CLASSES =
    'flex h-8 min-w-0 grow items-center gap-2 rounded-sm border border-(--color-border-subtle) bg-(--color-card-bg) pl-2.5 pr-0.5 transition-colors duration-150 hover:border-foreground/20 focus-within:border-foreground/45 has-[[aria-invalid=true]]:border-red-400/60'

const INPUT_CLASSES =
    'h-full min-w-0 grow bg-transparent font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground'

type Props = {
    store: FindReplaceStore
    replaceInputRef: React.RefObject<HTMLInputElement | null>
}

export const FindControls = forwardRef<HTMLInputElement, Props>(function FindControls(
    { store, replaceInputRef },
    findInputRef
) {
    const {
        workspace,
        matches,
        matchesTruncated,
        searchError,
        currentMatchIndex,
        setSearch,
        setReplace,
        toggleOption,
        nextMatch,
        previousMatch,
        replaceCurrent,
        replaceFirst,
        replaceAll
    } = store

    const currentMatch = matches[currentMatchIndex]
    const position = currentMatch ? getLineAndColumn(workspace.input, currentMatch.start) : null

    async function runReplaceAll() {
        const result = await replaceAll()
        if (!result.ok) {
            toast.error(result.error)
            return
        }
        toast.success(`Replaced ${result.count} occurrence${result.count === 1 ? '' : 's'}`)
    }

    async function runReplaceFirst() {
        const result = await replaceFirst()
        if (!result.ok) {
            toast.error(result.error)
            return
        }
        toast.success(result.count > 0 ? 'Replaced first occurrence' : 'Nothing to replace')
    }

    async function runReplaceCurrent() {
        const result = await replaceCurrent()
        if (!result.ok) {
            toast.error(result.error)
            return
        }
        if (result.count > 0) toast.success('Replaced selected match')
    }

    const status =
        workspace.search === ''
            ? ''
            : matches.length === 0
              ? 'No matches'
              : `${currentMatchIndex + 1}/${matches.length}${matchesTruncated ? '+' : ''}${position ? ` · L${position.line}:${position.column}` : ''}`

    return (
        <div className='tool-panel flex flex-col gap-1.5 p-2'>
            <div className='flex flex-col gap-1.5 @xl:flex-row @xl:items-center'>
                <div className={FIELD_CLASSES}>
                    <label htmlFor='find-input' className='sr-only'>
                        Find
                    </label>
                    <input
                        id='find-input'
                        ref={findInputRef}
                        value={workspace.search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder='Find'
                        autoComplete='off'
                        spellCheck={false}
                        aria-invalid={searchError !== null}
                        aria-describedby={searchError ? 'find-error' : 'find-status'}
                        onKeyDown={(event) => {
                            if (event.key !== 'Enter') return
                            event.preventDefault()
                            if (event.shiftKey) previousMatch()
                            else nextMatch()
                        }}
                        className={INPUT_CLASSES}
                    />
                    <span
                        id='find-status'
                        aria-live='polite'
                        className='shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums'
                    >
                        {status}
                    </span>
                    <PasteButton
                        label='Paste into find'
                        onPaste={setSearch}
                        className='size-6'
                        iconClassName='size-3'
                    />
                    <div
                        role='group'
                        aria-label='Search options'
                        className='flex shrink-0 items-center'
                    >
                        <OptionToggle
                            pressed={workspace.options.caseSensitive}
                            hint='Match case'
                            onToggle={() => toggleOption('caseSensitive')}
                        >
                            Aa
                        </OptionToggle>
                        <OptionToggle
                            pressed={workspace.options.wholeWord}
                            hint='Whole word'
                            onToggle={() => toggleOption('wholeWord')}
                        >
                            ab
                        </OptionToggle>
                        <OptionToggle
                            pressed={workspace.options.regex}
                            hint='Regular expression'
                            onToggle={() => toggleOption('regex')}
                        >
                            .*
                        </OptionToggle>
                        <OptionToggle
                            pressed={workspace.options.multiline}
                            hint='Multiline: ^ and $ per line'
                            align='end'
                            disabled={!workspace.options.regex}
                            onToggle={() => toggleOption('multiline')}
                        >
                            ¶
                        </OptionToggle>
                    </div>
                </div>

                <div className='flex items-center gap-1'>
                    <Button
                        variant='outline'
                        size='icon'
                        tip='Previous match (Shift+Enter)'
                        disabled={matches.length === 0}
                        onClick={previousMatch}
                    >
                        <ChevronUp aria-hidden className='size-4' />
                    </Button>
                    <Button
                        variant='outline'
                        size='icon'
                        tip='Next match (Enter)'
                        tipAlign='end'
                        disabled={matches.length === 0}
                        onClick={nextMatch}
                    >
                        <ChevronDown aria-hidden className='size-4' />
                    </Button>
                </div>
            </div>

            <div className='flex flex-col gap-1.5 @xl:flex-row @xl:items-center'>
                <div className={FIELD_CLASSES}>
                    <label htmlFor='replace-input' className='sr-only'>
                        Replace with
                    </label>
                    <input
                        id='replace-input'
                        ref={replaceInputRef}
                        value={workspace.replace}
                        onChange={(event) => setReplace(event.target.value)}
                        placeholder={
                            workspace.options.regex ? 'Replace with, $1 for groups' : 'Replace with'
                        }
                        autoComplete='off'
                        spellCheck={false}
                        className={INPUT_CLASSES}
                    />
                    <PasteButton
                        label='Paste into replace'
                        onPaste={setReplace}
                        className='size-6'
                        iconClassName='size-3'
                    />
                    <div
                        role='group'
                        aria-label='Replace options'
                        className='flex shrink-0 items-center'
                    >
                        <OptionToggle
                            pressed={workspace.options.preserveCase}
                            hint='Preserve case'
                            onToggle={() => toggleOption('preserveCase')}
                        >
                            AB
                        </OptionToggle>
                        <OptionToggle
                            pressed={workspace.options.extract}
                            hint='Extract: output only the matches, one per line'
                            align='end'
                            onToggle={() => toggleOption('extract')}
                        >
                            <ListFilter aria-hidden className='size-3' />
                        </OptionToggle>
                        <OptionToggle
                            pressed={workspace.options.trimWhitespace}
                            hint='Trim trailing whitespace'
                            align='end'
                            onToggle={() => toggleOption('trimWhitespace')}
                        >
                            ␣
                        </OptionToggle>
                    </div>
                </div>

                <div className='flex items-center gap-1'>
                    <Button
                        variant='outline'
                        size='sm'
                        disabled={matches.length === 0}
                        onClick={runReplaceCurrent}
                    >
                        Replace
                    </Button>
                    <Button
                        variant='outline'
                        size='sm'
                        disabled={workspace.search === '' || searchError !== null}
                        onClick={runReplaceFirst}
                    >
                        First
                    </Button>
                    <Button
                        variant='default'
                        size='sm'
                        data-tip='Ctrl+Shift+H'
                        data-tip-align='end'
                        disabled={workspace.search === '' || searchError !== null}
                        onClick={runReplaceAll}
                    >
                        Replace all
                    </Button>
                </div>
            </div>

            {searchError !== null && (
                <p id='find-error' role='alert' className='px-1 font-mono text-[11px] text-red-400'>
                    {searchError}
                </p>
            )}
        </div>
    )
})
