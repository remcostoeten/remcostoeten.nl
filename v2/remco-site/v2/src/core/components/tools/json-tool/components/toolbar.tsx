'use client'

import { useRouter } from 'next/navigation'

import { FileDiff, Wand2 } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { Input } from '@/core/components/tools/ui/input'
import { toast } from '@/core/components/tools/ui/toast'

import { SegmentedControl } from '../../components/segmented-control'
import { ToggleChip } from '../../components/toggle-chip'
import { writeDiffHandoff } from '../../diff-checker/utils/handoff'
import type { JsonToolStore } from '../hooks/use-json-tool-store'
import type { Indent, OutputMode } from '../types'

const MODES: readonly { value: OutputMode; label: string; hint: string }[] = [
    { value: 'formatted', label: 'Formatted', hint: 'Pretty-printed JSON' },
    { value: 'minified', label: 'Minified', hint: 'JSON on a single line' },
    {
        value: 'typescript',
        label: 'TypeScript',
        hint: 'Infer a TypeScript type from the value'
    },
    { value: 'yaml', label: 'YAML', hint: 'Render the value as YAML' },
    {
        value: 'csv',
        label: 'CSV',
        hint: 'Flatten an array of rows into CSV'
    }
]

const INDENTS: readonly { value: Indent; label: string; hint: string }[] = [
    { value: '2', label: '2', hint: 'Indent with two spaces' },
    { value: '4', label: '4', hint: 'Indent with four spaces' },
    { value: 'tab', label: 'Tab', hint: 'Indent with tabs' }
]

type Props = {
    store: JsonToolStore
}

export function Toolbar({ store }: Props) {
    const { options, setOption, toggleSortKeys, applyToInput, output, error } = store
    const router = useRouter()

    function compareInDiffChecker() {
        if (!output.ok) {
            toast.error('Fix the JSON first')
            return
        }
        writeDiffHandoff({
            left: store.input,
            right: output.text,
            leftLabel: 'Input',
            rightLabel: `Output · ${options.mode}`
        })
        router.push('/tools/diff-checker')
    }

    return (
        <section
            aria-label='Output options'
            className='tool-panel flex flex-wrap items-center gap-2 p-3'
        >
            <SegmentedControl
                label='Output format'
                value={options.mode}
                segments={MODES}
                onChange={(value) => setOption('mode', value)}
            />

            {options.mode === 'formatted' && (
                <SegmentedControl
                    label='Indentation'
                    value={options.indent}
                    segments={INDENTS}
                    onChange={(value) => setOption('indent', value)}
                />
            )}

            {options.mode === 'typescript' && (
                <Input
                    value={options.typeName}
                    onChange={(event) => setOption('typeName', event.target.value)}
                    aria-label='Type name'
                    spellCheck={false}
                    autoComplete='off'
                    className='h-7 w-32 rounded-md font-mono text-xs'
                />
            )}

            <ToggleChip
                pressed={options.sortKeys}
                label='Sort keys'
                hint="Sort every object's keys alphabetically"
                onToggle={toggleSortKeys}
            />

            <div className='ml-auto flex flex-wrap items-center justify-end gap-0.5'>
                <Button
                    variant='ghost'
                    size='sm'
                    className='h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground'
                    title='Rewrite the input with the current formatting'
                    disabled={error !== null}
                    onClick={applyToInput}
                >
                    <Wand2 aria-hidden className='size-3.5' />
                    Format input
                </Button>
                <Button
                    variant='ghost'
                    size='sm'
                    className='h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground'
                    title='Open the input and the output in the Diff Checker'
                    onClick={compareInDiffChecker}
                >
                    <FileDiff aria-hidden className='size-3.5' />
                    Compare in Diff Checker
                </Button>
            </div>
        </section>
    )
}
