'use client'

import { useState } from 'react'

import { Button } from '@/core/components/tools/ui/button'
import { Input } from '@/core/components/tools/ui/input'
import { toast } from '@/core/components/tools/ui/toast'

import type { FindReplaceStore } from '../hooks/use-find-replace-store'
import type { ReplaceMode } from '../types'

type AdvancedMode = 'nth' | 'after' | 'fromLast' | 'allExcept'

const MODE_LABELS: Record<AdvancedMode, string> = {
    nth: 'Replace match #',
    after: 'Replace matches after #',
    fromLast: 'Replace match # from the end',
    allExcept: 'Replace all except containing'
}

type Props = {
    store: FindReplaceStore
}

export function AdvancedReplace({ store }: Props) {
    const [mode, setMode] = useState<AdvancedMode>('nth')
    const [number, setNumber] = useState('1')
    const [exclude, setExclude] = useState('')

    async function run() {
        if (store.workspace.search === '') {
            toast.error('Enter a find pattern first')
            return
        }

        let replaceMode: ReplaceMode
        let label: string
        if (mode === 'allExcept') {
            if (exclude.trim() === '') {
                toast.error('Enter text to exclude')
                return
            }
            replaceMode = { allExcept: exclude }
            label = `Replace all except containing “${exclude}”`
        } else {
            const parsed = Number.parseInt(number, 10)
            if (!Number.isFinite(parsed) || parsed < 1) {
                toast.error('Enter a position of 1 or more')
                return
            }
            const zeroBased = parsed - 1
            if (mode === 'nth') {
                replaceMode = { nth: zeroBased }
                label = `Replace match #${parsed}`
            } else if (mode === 'after') {
                replaceMode = { after: zeroBased }
                label = `Replace matches after #${parsed}`
            } else {
                replaceMode = { fromLast: zeroBased }
                label = `Replace match #${parsed} from the end`
            }
        }

        const result = await store.replaceAdvanced(replaceMode, label)
        if (!result.ok) {
            toast.error(result.error)
            return
        }
        toast.success(
            result.count > 0
                ? `Replaced ${result.count} occurrence${result.count === 1 ? '' : 's'}`
                : 'Nothing matched'
        )
    }

    return (
        <div
            role='group'
            aria-label='Advanced replace'
            className='tool-panel flex flex-wrap items-center gap-2 p-2'
        >
            <label htmlFor='advanced-mode' className='sr-only'>
                Advanced replace mode
            </label>
            <select
                id='advanced-mode'
                value={mode}
                onChange={(event) => setMode(event.target.value as AdvancedMode)}
                className='h-8 rounded-sm border border-(--color-border-subtle) bg-background px-1.5 text-xs text-foreground focus-visible:border-foreground/45 focus-visible:outline-none'
            >
                {(Object.keys(MODE_LABELS) as AdvancedMode[]).map((key) => (
                    <option key={key} value={key}>
                        {MODE_LABELS[key]}
                    </option>
                ))}
            </select>

            {mode === 'allExcept' ? (
                <>
                    <label htmlFor='advanced-exclude' className='sr-only'>
                        Text to exclude
                    </label>
                    <Input
                        autoComplete='off'
                        id='advanced-exclude'
                        value={exclude}
                        onChange={(event) => setExclude(event.target.value)}
                        placeholder='Skip matches containing…'
                        className='h-8 w-48 !border-(--color-border-subtle) font-mono text-xs'
                    />
                </>
            ) : (
                <>
                    <label htmlFor='advanced-number' className='sr-only'>
                        Match position (1-based)
                    </label>
                    <Input
                        autoComplete='off'
                        id='advanced-number'
                        type='number'
                        min={1}
                        value={number}
                        onChange={(event) => setNumber(event.target.value)}
                        className='h-8 w-16 !border-(--color-border-subtle) font-mono text-xs'
                    />
                </>
            )}

            <Button
                variant='outline'
                size='sm'
                className='h-8 !border-(--color-border-subtle)'
                onClick={run}
            >
                Apply
            </Button>
        </div>
    )
}
