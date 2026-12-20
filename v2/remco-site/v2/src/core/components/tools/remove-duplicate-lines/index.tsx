'use client'

import { useMemo, useState } from 'react'

import { plural } from '@/core/components/tools/shared/plural'

import { CheckChip } from '../components/check-chip'
import { LineEditorPanels } from '../components/line-editor-panels'
import { SegmentedControl } from '../components/segmented-control'
import { removeDuplicateLines } from './utils/remove-duplicate-lines'
import type { DedupeOptions, KeepOccurrence } from './utils/remove-duplicate-lines'

const KEEP_OPTIONS: readonly { value: KeepOccurrence; label: string; hint: string }[] = [
    { value: 'first', label: 'Keep first', hint: 'Keep the first occurrence of each line' },
    { value: 'last', label: 'Keep last', hint: 'Keep the last occurrence of each line' }
]

const DEFAULT_OPTIONS: DedupeOptions = {
    ignoreCase: false,
    trimWhitespace: false,
    removeEmpty: false,
    keep: 'first'
}

export default function RemoveDuplicateLinesTool() {
    const [input, setInput] = useState('')
    const [options, setOptions] = useState<DedupeOptions>(DEFAULT_OPTIONS)
    const result = useMemo(() => removeDuplicateLines(input, options), [input, options])

    function toggle(key: 'ignoreCase' | 'trimWhitespace' | 'removeEmpty') {
        setOptions((current) => ({ ...current, [key]: !current[key] }))
    }

    const status =
        input === ''
            ? null
            : [
                  `${plural(result.duplicatesRemoved, 'duplicate')} removed`,
                  result.emptyRemoved > 0 && `${plural(result.emptyRemoved, 'empty line')} dropped`
              ]
                  .filter(Boolean)
                  .join(' · ')

    return (
        <div className='flex flex-col gap-3'>
            <div
                role='toolbar'
                aria-label='Duplicate line options'
                className='tool-panel flex flex-wrap items-center gap-2 p-2'
            >
                <SegmentedControl
                    label='Which occurrence to keep'
                    value={options.keep}
                    segments={KEEP_OPTIONS}
                    onChange={(keep) => setOptions((current) => ({ ...current, keep }))}
                />
                <div className='flex flex-wrap items-center gap-1'>
                    <CheckChip
                        checked={options.ignoreCase}
                        hint='Treat lines that differ only in case as duplicates'
                        onToggle={() => toggle('ignoreCase')}
                    >
                        Ignore case
                    </CheckChip>
                    <CheckChip
                        checked={options.trimWhitespace}
                        hint='Ignore leading and trailing whitespace when comparing lines'
                        onToggle={() => toggle('trimWhitespace')}
                    >
                        Trim whitespace
                    </CheckChip>
                    <CheckChip
                        checked={options.removeEmpty}
                        hint='Drop empty and whitespace-only lines'
                        align='end'
                        onToggle={() => toggle('removeEmpty')}
                    >
                        Remove empty lines
                    </CheckChip>
                </div>
            </div>

            <LineEditorPanels
                input={input}
                output={result.output}
                onInputChange={setInput}
                inputPlaceholder='Paste lines here, one item per line…'
                outputPlaceholder='The text without duplicate lines appears here…'
                outputStatus={status}
            />
        </div>
    )
}
