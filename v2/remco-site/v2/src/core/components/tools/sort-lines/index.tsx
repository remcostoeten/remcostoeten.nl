'use client'

import { useMemo, useState } from 'react'

import { Shuffle } from 'lucide-react'

import { plural } from '@/core/components/tools/shared/plural'
import { Button } from '@/core/components/tools/ui/button'

import { CheckChip } from '../components/check-chip'
import { LineEditorPanels } from '../components/line-editor-panels'
import { SegmentedControl } from '../components/segmented-control'
import { sortLines } from './utils/sort-lines'
import type { SortMode } from './utils/sort-lines'

const SORT_MODES: readonly { value: SortMode; label: string; hint: string }[] = [
    { value: 'ascending', label: 'A→Z', hint: 'Sort alphabetically from A to Z' },
    { value: 'descending', label: 'Z→A', hint: 'Sort alphabetically from Z to A' },
    {
        value: 'natural',
        label: 'Natural',
        hint: 'Sort numbers by value, so item 2 comes before item 10'
    },
    { value: 'length', label: 'Length', hint: 'Sort from shortest to longest line' },
    { value: 'reverse', label: 'Reverse', hint: 'Reverse the current line order' },
    { value: 'shuffle', label: 'Shuffle', hint: 'Put the lines in a random order' }
]

type ToggleKey = 'ignoreCase' | 'removeEmpty' | 'removeDuplicates'

export default function SortLinesTool() {
    const [input, setInput] = useState('')
    const [mode, setMode] = useState<SortMode>('ascending')
    const [flags, setFlags] = useState<Record<ToggleKey, boolean>>({
        ignoreCase: false,
        removeEmpty: false,
        removeDuplicates: false
    })
    const [seed, setSeed] = useState(1)

    const result = useMemo(
        () => sortLines(input, { mode, seed, ...flags }),
        [input, mode, seed, flags]
    )

    function toggle(key: ToggleKey) {
        setFlags((current) => ({ ...current, [key]: !current[key] }))
    }

    function reshuffle() {
        setSeed(Math.floor(Math.random() * 4294967296))
        setMode('shuffle')
    }

    const status = [
        result.duplicatesRemoved > 0 && `${plural(result.duplicatesRemoved, 'duplicate')} removed`,
        result.emptyRemoved > 0 && `${plural(result.emptyRemoved, 'empty line')} removed`
    ]
        .filter(Boolean)
        .join(' · ')

    return (
        <div className='flex flex-col gap-3'>
            <div
                role='toolbar'
                aria-label='Sort options'
                className='tool-panel flex flex-wrap items-center gap-2 p-2'
            >
                <div className='flex items-center gap-1'>
                    <SegmentedControl
                        label='Sort order'
                        value={mode}
                        segments={SORT_MODES}
                        onChange={setMode}
                    />
                    {mode === 'shuffle' && (
                        <span className='inline-flex transition-[scale,opacity] duration-150 ease-(--ease-out-quint) starting:scale-95 starting:opacity-0'>
                            <Button
                                variant='outline'
                                size='icon'
                                tip='Shuffle again'
                                onClick={reshuffle}
                            >
                                <Shuffle aria-hidden className='size-3.5' />
                            </Button>
                        </span>
                    )}
                </div>
                <div className='flex flex-wrap items-center gap-1'>
                    <CheckChip
                        checked={flags.ignoreCase}
                        hint='Compare lines without regard to upper and lower case'
                        onToggle={() => toggle('ignoreCase')}
                    >
                        Ignore case
                    </CheckChip>
                    <CheckChip
                        checked={flags.removeEmpty}
                        hint='Drop empty and whitespace-only lines'
                        onToggle={() => toggle('removeEmpty')}
                    >
                        Remove empty
                    </CheckChip>
                    <CheckChip
                        checked={flags.removeDuplicates}
                        hint='Keep only the first occurrence of each line'
                        align='end'
                        onToggle={() => toggle('removeDuplicates')}
                    >
                        Remove duplicates
                    </CheckChip>
                </div>
            </div>

            <LineEditorPanels
                input={input}
                output={result.output}
                onInputChange={setInput}
                inputPlaceholder='Paste lines here, one item per line…'
                outputPlaceholder='The sorted lines appear here…'
                outputStatus={status === '' ? null : status}
            />
        </div>
    )
}
