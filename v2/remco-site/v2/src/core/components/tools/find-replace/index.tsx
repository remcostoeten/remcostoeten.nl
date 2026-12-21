'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useRef, useState } from 'react'

import { FileClock, FileDiff, Keyboard, Redo2, RotateCcw, Undo2 } from 'lucide-react'

import { confirmStep } from '@/core/components/tools/shared/confirm-step'
import { useShortcutMap } from '@/core/components/tools/shared/use-shortcut-map'
import { Button } from '@/core/components/tools/ui/button'
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger
} from '@/core/components/tools/ui/collapsible'
import { toast } from '@/core/components/tools/ui/toast'

import { SegmentedControl } from '../components/segmented-control'
import { writeDiffHandoff } from '../diff-checker/utils/handoff'
import { AdvancedReplace } from './components/advanced-replace'
import { CaseTools } from './components/case-tools'
import { EditorPanels } from './components/editor-panels'
import { FindControls } from './components/find-controls'
import { LineTools } from './components/line-tools'
import { SnapshotSidebar } from './components/snapshot-sidebar'
import { TextTransforms } from './components/text-transforms'
import { WorkspaceBar } from './components/workspace-bar'
import { useFindReplaceStore } from './hooks/use-find-replace-store'
import { useGlobalPaste } from './hooks/use-global-paste'

type ToolTab = 'lines' | 'case' | 'advanced'

const TOOL_TABS: readonly { value: ToolTab; label: string }[] = [
    { value: 'lines', label: 'Lines' },
    { value: 'case', label: 'Letter case' },
    { value: 'advanced', label: 'Advanced replace' }
]

const SHORTCUTS: { keys: string; action: string }[] = [
    { keys: 'Ctrl+F', action: 'Focus the find field' },
    { keys: 'Ctrl+H', action: 'Focus the replace field' },
    { keys: 'Ctrl+Shift+H', action: 'Replace all' },
    { keys: 'Enter / Shift+Enter', action: 'Next / previous match in the find field' },
    { keys: 'Ctrl+G / Ctrl+Shift+G', action: 'Next / previous match anywhere' },
    { keys: 'F3 / Shift+F3', action: 'Next / previous match' },
    { keys: 'Ctrl+Shift+S', action: 'Create a snapshot' },
    { keys: 'Ctrl+Z / Ctrl+Y', action: 'Undo / redo (outside text fields)' },
    { keys: 'Ctrl+V', action: 'Paste into the editor from anywhere' },
    { keys: 'Ctrl+C', action: 'Copy everything when the output has focus' }
]

export default function FindReplaceTool() {
    const store = useFindReplaceStore()
    const router = useRouter()
    const findInputRef = useRef<HTMLInputElement>(null)
    const replaceInputRef = useRef<HTMLInputElement>(null)
    const [showSnapshots, setShowSnapshots] = useState(false)
    const [toolTab, setToolTab] = useState<ToolTab>('lines')

    useGlobalPaste(
        useCallback(
            (text: string) => {
                store.commitInput(text)
                toast.success('Pasted into the editor')
            },
            [store.commitInput]
        )
    )

    const runReplaceAll = useCallback(async () => {
        const result = await store.replaceAll()
        if (!result.ok) {
            toast.error(result.error)
            return
        }
        toast.success(`Replaced ${result.count} occurrence${result.count === 1 ? '' : 's'}`)
    }, [store.replaceAll])

    const takeSnapshot = useCallback(() => {
        store.createSnapshot()
        toast.success('Snapshot created')
    }, [store.createSnapshot])

    useShortcutMap(
        {
            focusFind: {
                keys: 'mod+f',
                handler: () => findInputRef.current?.focus(),
                options: { description: 'Focus find field' }
            },
            focusReplace: {
                keys: 'mod+h',
                handler: () => replaceInputRef.current?.focus(),
                options: { description: 'Focus replace field' }
            },
            replaceAll: {
                keys: 'mod+shift+h',
                handler: runReplaceAll,
                options: { description: 'Replace all occurrences' }
            },
            snapshot: {
                keys: 'mod+shift+s',
                handler: takeSnapshot,
                options: { description: 'Create snapshot' }
            },
            nextMatchMod: {
                keys: 'mod+g',
                handler: store.nextMatch,
                options: { description: 'Go to next match' }
            },
            previousMatchMod: {
                keys: 'mod+shift+g',
                handler: store.previousMatch,
                options: { description: 'Go to previous match' }
            },
            nextMatch: {
                keys: 'f3',
                handler: store.nextMatch,
                options: { description: 'Go to next match' }
            },
            previousMatch: {
                keys: 'shift+f3',
                handler: store.previousMatch,
                options: { description: 'Go to previous match' }
            }
        },
        { ignoreInputs: false }
    )

    useShortcutMap({
        undo: {
            keys: 'mod+z',
            handler: store.undo,
            options: { description: 'Undo last transformation' }
        },
        redo: {
            keys: 'mod+y',
            handler: store.redo,
            options: { description: 'Redo transformation' }
        }
    })

    const compareSnapshot = useCallback(
        (snapshotId: string) => {
            const snapshot = store.workspace.snapshots.find((item) => item.id === snapshotId)
            if (!snapshot) return
            writeDiffHandoff({
                left: store.displayedOutput,
                right: snapshot.output,
                leftLabel: 'Current output',
                rightLabel: snapshot.label
            })
            router.push('/tools/diff-checker')
        },
        [store.workspace.snapshots, store.displayedOutput, router]
    )

    const compareInDiffChecker = useCallback(() => {
        writeDiffHandoff({
            left: store.workspace.input,
            right: store.displayedOutput,
            leftLabel: 'Input',
            rightLabel: 'Output'
        })
        router.push('/tools/diff-checker')
    }, [store.workspace.input, store.displayedOutput, router])

    function resetWorkspace() {
        if (
            !confirmStep(
                'reset-workspace',
                'Reset this workspace? Input, output, search and options are cleared. Snapshots are kept.'
            )
        ) {
            return
        }
        store.commitInput('')
        store.setOutput('')
        store.setSearch('')
        store.setReplace('')
        toast.success('Workspace reset')
    }

    return (
        <div className='flex flex-col gap-3'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
                <WorkspaceBar store={store} />
                <div
                    role='group'
                    aria-label='Editing actions'
                    className='flex items-center gap-0.5'
                >
                    <Button
                        variant='ghost'
                        size='sm'
                        className='size-7 p-0 text-muted-foreground hover:text-foreground'
                        tip='Undo (Ctrl+Z)'
                        disabled={!store.canUndo}
                        onClick={store.undo}
                    >
                        <Undo2 aria-hidden className='size-3.5' />
                    </Button>
                    <Button
                        variant='ghost'
                        size='sm'
                        className='size-7 p-0 text-muted-foreground hover:text-foreground'
                        tip='Redo (Ctrl+Y)'
                        disabled={!store.canRedo}
                        onClick={store.redo}
                    >
                        <Redo2 aria-hidden className='size-3.5' />
                    </Button>
                    <Button
                        variant='ghost'
                        size='sm'
                        className='size-7 p-0 text-muted-foreground hover:text-red-400'
                        tip='Reset workspace'
                        onClick={resetWorkspace}
                    >
                        <RotateCcw aria-hidden className='size-3.5' />
                    </Button>
                    <Button
                        variant='ghost'
                        size='sm'
                        className='h-7 gap-1.5 px-2 font-mono text-[11px] font-normal text-muted-foreground hover:text-foreground'
                        data-tip='Open input and output in Diff Checker'
                        data-tip-align='end'
                        onClick={compareInDiffChecker}
                    >
                        <FileDiff aria-hidden className='size-3.5' />
                        Compare
                    </Button>
                    <Button
                        variant='ghost'
                        size='sm'
                        className='h-7 gap-1.5 px-2 font-mono text-[11px] font-normal text-muted-foreground hover:text-foreground aria-pressed:bg-(--color-button-bg-hover) aria-pressed:text-foreground'
                        aria-pressed={showSnapshots}
                        onClick={() => setShowSnapshots((value) => !value)}
                    >
                        <FileClock aria-hidden className='size-3.5' />
                        History
                    </Button>
                </div>
            </div>

            <div
                className={
                    showSnapshots
                        ? 'grid grid-cols-1 gap-3 @6xl:grid-cols-[minmax(0,1fr)_18rem]'
                        : 'grid grid-cols-1 gap-3'
                }
            >
                <div className='flex min-w-0 flex-col gap-3'>
                    <FindControls
                        ref={findInputRef}
                        store={store}
                        replaceInputRef={replaceInputRef}
                    />
                    <EditorPanels store={store} />
                </div>

                {showSnapshots && <SnapshotSidebar store={store} onCompare={compareSnapshot} />}
            </div>

            <section aria-label='More text tools' className='flex flex-col gap-2'>
                <SegmentedControl
                    label='Text tools'
                    mode='tab'
                    idPrefix='text-tools'
                    className='self-start'
                    value={toolTab}
                    segments={TOOL_TABS}
                    onChange={setToolTab}
                />
                <div
                    role='tabpanel'
                    id={`text-tools-${toolTab}`}
                    aria-labelledby={`text-tools-tab-${toolTab}`}
                >
                    {toolTab === 'lines' && (
                        <div className='flex flex-col gap-2'>
                            <TextTransforms store={store} />
                            <LineTools store={store} />
                        </div>
                    )}
                    {toolTab === 'case' && <CaseTools store={store} />}
                    {toolTab === 'advanced' && <AdvancedReplace store={store} />}
                </div>
            </section>

            <Collapsible>
                <CollapsibleTrigger asChild>
                    <Button
                        variant='ghost'
                        size='sm'
                        className='h-7 gap-1.5 px-2 font-mono text-[11px] font-normal text-muted-foreground hover:text-foreground'
                    >
                        <Keyboard aria-hidden className='size-3.5' />
                        Keyboard shortcuts
                    </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <dl className='mt-2 grid grid-cols-1 gap-x-6 gap-y-1.5 border border-(--color-border-subtle) bg-(--color-card-bg) p-3 text-xs @xl:grid-cols-2'>
                        {SHORTCUTS.map((shortcut) => (
                            <div
                                key={shortcut.keys}
                                className='flex items-baseline justify-between gap-3'
                            >
                                <dt className='text-muted-foreground'>{shortcut.action}</dt>
                                <dd>
                                    <kbd className='rounded-sm border border-(--color-border-subtle) bg-muted/60 px-1.5 py-0.5 font-mono text-[11px]'>
                                        {shortcut.keys}
                                    </kbd>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </CollapsibleContent>
            </Collapsible>
        </div>
    )
}
