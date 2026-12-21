'use client'

import { useEffect, useRef, useState } from 'react'

import { ArrowLeftRight, Eraser } from 'lucide-react'

import { confirmStep } from '@/core/components/tools/shared/confirm-step'
import { Button } from '@/core/components/tools/ui/button'
import { toast } from '@/core/components/tools/ui/toast'

import { ResizeHandle, useResizableHeight } from '../components/resize-handle'
import { useLocalStorage } from '../hooks/use-local-storage'
import { DiffOutput } from './components/diff-output'
import { TextPanel } from './components/text-panel'
import { readDiffHandoff } from './utils/handoff'

const PERSIST_DELAY_MS = 400

export default function DiffCheckerTool() {
    const resize = useResizableHeight()
    const [left, setLeft, leftHydrated] = useLocalStorage(
        'misc-tools:diff-checker:left',
        '',
        undefined,
        PERSIST_DELAY_MS
    )
    const [right, setRight, rightHydrated] = useLocalStorage(
        'misc-tools:diff-checker:right',
        '',
        undefined,
        PERSIST_DELAY_MS
    )
    const [labels, setLabels] = useState({ left: 'Original', right: 'Changed' })
    const consumedHandoff = useRef(false)

    useEffect(() => {
        if (consumedHandoff.current) return
        if (!leftHydrated || !rightHydrated) return
        consumedHandoff.current = true
        const handoff = readDiffHandoff()
        if (!handoff) return
        setLeft(handoff.left)
        setRight(handoff.right)
        setLabels({ left: handoff.leftLabel, right: handoff.rightLabel })
        toast.success('Loaded comparison from Find & Replace')
    }, [leftHydrated, rightHydrated, setLeft, setRight])

    function swap() {
        setLeft(right)
        setRight(left)
        setLabels((current) => ({ left: current.right, right: current.left }))
        toast.success('Sides swapped')
    }

    function clearAll() {
        if (left === '' && right === '') return
        if (!confirmStep('clear-both', 'Clear both sides?')) return
        setLeft('')
        setRight('')
        toast.success('Cleared')
    }

    return (
        <div className='flex flex-col gap-3'>
            <div className='flex flex-wrap items-center justify-end gap-0.5'>
                <Button
                    variant='ghost'
                    size='sm'
                    className='h-7 gap-1.5 px-2 font-mono text-[11px] font-normal text-muted-foreground hover:text-foreground'
                    data-tip='Swap the original and changed text'
                    onClick={swap}
                >
                    <ArrowLeftRight aria-hidden className='size-3.5' />
                    Swap sides
                </Button>
                <Button
                    variant='ghost'
                    size='sm'
                    className='h-7 gap-1.5 px-2 font-mono text-[11px] font-normal text-muted-foreground hover:text-red-400'
                    data-tip='Clear both sides'
                    data-tip-align='end'
                    onClick={clearAll}
                >
                    <Eraser aria-hidden className='size-3.5' />
                    Clear
                </Button>
            </div>

            <div className='tool-panel flex flex-col p-[4px]'>
                <div className='grid grid-cols-1 divide-y divide-(--color-border-subtle) @3xl:grid-cols-2 @3xl:divide-x @3xl:divide-y-0'>
                    <TextPanel
                        label={labels.left}
                        value={left}
                        onChange={setLeft}
                        resize={resize}
                        measure
                    />
                    <TextPanel
                        label={labels.right}
                        value={right}
                        onChange={setRight}
                        resize={resize}
                    />
                </div>
                <ResizeHandle resize={resize} label='Resize both sides' />
            </div>

            <DiffOutput
                leftText={left}
                rightText={right}
                leftLabel={labels.left}
                rightLabel={labels.right}
            />
        </div>
    )
}
