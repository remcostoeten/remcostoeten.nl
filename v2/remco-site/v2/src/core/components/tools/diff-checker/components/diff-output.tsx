'use client'

import { Fragment, useDeferredValue, useMemo, useRef, useState } from 'react'

import { ChevronDown, ChevronUp, Columns2, Rows3 } from 'lucide-react'

import { plural } from '@/core/components/tools/shared/plural'
import { Button } from '@/core/components/tools/ui/button'
import { announce } from '@/core/components/tools/ui/toast'
import { cn } from '@/core/utils/cn'

import { SegmentedControl } from '../../components/segmented-control'
import type { DiffGranularity, DiffLine } from '../types'
import { diffLines, diffSegments, summarizeDiff } from '../utils/diff'

const CONTEXT_LINES = 3
const COLLAPSE_THRESHOLD = 8

const GRANULARITIES: {
    value: DiffGranularity
    label: string
    hint: string
}[] = [
    { value: 'line', label: 'Line', hint: 'Highlight whole changed lines' },
    { value: 'word', label: 'Word', hint: 'Highlight changed words' },
    {
        value: 'char',
        label: 'Char',
        hint: 'Highlight changed characters'
    }
]

type DiffRow =
    | {
          kind: 'line'
          left: DiffLine | null
          right: DiffLine | null
          hunk: number
      }
    | { kind: 'collapsed'; count: number; groupIndex: number }

function buildRows(
    lines: DiffLine[],
    expandedGroups: Set<number>
): { rows: DiffRow[]; hunkCount: number } {
    const rows: DiffRow[] = []
    let index = 0
    let groupIndex = 0
    let hunk = -1

    while (index < lines.length) {
        const line = lines[index]

        if (line.type === 'equal') {
            let end = index
            while (end < lines.length && lines[end].type === 'equal') end += 1
            const runLength = end - index
            const isFirst = index === 0
            const isLast = end === lines.length
            const leading = isFirst ? 0 : CONTEXT_LINES
            const trailing = isLast ? 0 : CONTEXT_LINES

            if (
                runLength > leading + trailing + COLLAPSE_THRESHOLD &&
                !expandedGroups.has(groupIndex)
            ) {
                for (let i = index; i < index + leading; i += 1) {
                    rows.push({
                        kind: 'line',
                        left: lines[i],
                        right: lines[i],
                        hunk
                    })
                }
                rows.push({
                    kind: 'collapsed',
                    count: runLength - leading - trailing,
                    groupIndex
                })
                for (let i = end - trailing; i < end; i += 1) {
                    rows.push({
                        kind: 'line',
                        left: lines[i],
                        right: lines[i],
                        hunk
                    })
                }
            } else {
                for (let i = index; i < end; i += 1) {
                    rows.push({
                        kind: 'line',
                        left: lines[i],
                        right: lines[i],
                        hunk
                    })
                }
            }
            groupIndex += 1
            index = end
            continue
        }

        hunk += 1
        const removed: DiffLine[] = []
        const added: DiffLine[] = []
        while (index < lines.length && lines[index].type === 'removed') {
            removed.push(lines[index])
            index += 1
        }
        while (index < lines.length && lines[index].type === 'added') {
            added.push(lines[index])
            index += 1
        }
        const rowCount = Math.max(removed.length, added.length)
        for (let i = 0; i < rowCount; i += 1) {
            rows.push({
                kind: 'line',
                left: removed[i] ?? null,
                right: added[i] ?? null,
                hunk
            })
        }
    }

    return { rows, hunkCount: hunk + 1 }
}

function InlineDiffText({
    a,
    b,
    side,
    granularity
}: {
    a: string
    b: string
    side: 'removed' | 'added'
    granularity: DiffGranularity
}) {
    const segments = useMemo(() => diffSegments(a, b, granularity), [a, b, granularity])
    return (
        <>
            {segments
                .filter((segment) => segment.type === 'equal' || segment.type === side)
                .map((segment, index) => (
                    <span
                        key={index}
                        className={cn(
                            segment.type === 'removed' && 'rounded-[2px] bg-red-500/25',
                            segment.type === 'added' && 'rounded-[2px] bg-brand-400/30'
                        )}
                    >
                        {segment.text}
                    </span>
                ))}
        </>
    )
}

function DiffCell({
    line,
    counterpart,
    granularity
}: {
    line: DiffLine | null
    counterpart: DiffLine | null
    granularity: DiffGranularity
}) {
    if (line === null) {
        return <div aria-hidden className='h-full min-h-5 bg-muted/30' />
    }
    const paired =
        granularity !== 'line' &&
        counterpart !== null &&
        line.type !== 'equal' &&
        counterpart.type !== 'equal'

    return (
        <div
            className={cn(
                'flex min-h-5 gap-2 px-2',
                line.type === 'removed' && 'bg-red-500/10',
                line.type === 'added' && 'bg-brand-400/10'
            )}
        >
            <span aria-hidden className='w-8 shrink-0 text-right text-muted-foreground select-none'>
                {line.aLine ?? line.bLine ?? ''}
            </span>
            <span aria-hidden className='w-3 shrink-0 text-muted-foreground select-none'>
                {line.type === 'removed' ? '−' : line.type === 'added' ? '+' : ''}
            </span>
            <span className='min-w-0 break-words whitespace-pre-wrap'>
                <span className='sr-only'>
                    {line.type === 'removed'
                        ? 'Removed line: '
                        : line.type === 'added'
                          ? 'Added line: '
                          : ''}
                </span>
                {paired && line.type === 'removed' ? (
                    <InlineDiffText
                        a={line.text}
                        b={counterpart.text}
                        side='removed'
                        granularity={granularity}
                    />
                ) : paired && line.type === 'added' ? (
                    <InlineDiffText
                        a={counterpart.text}
                        b={line.text}
                        side='added'
                        granularity={granularity}
                    />
                ) : (
                    line.text || ' '
                )}
            </span>
        </div>
    )
}

type Props = {
    leftText: string
    rightText: string
    leftLabel: string
    rightLabel: string
}

export function DiffOutput({ leftText, rightText, leftLabel, rightLabel }: Props) {
    const [inline, setInline] = useState(false)
    const [granularity, setGranularity] = useState<DiffGranularity>('word')
    const [expandedGroups, setExpandedGroups] = useState<Set<number>>(new Set())
    const [activeHunk, setActiveHunk] = useState(0)
    const containerRef = useRef<HTMLDivElement>(null)

    const deferredLeft = useDeferredValue(leftText)
    const deferredRight = useDeferredValue(rightText)
    const lines = useMemo(
        () => diffLines(deferredLeft, deferredRight),
        [deferredLeft, deferredRight]
    )
    const [linesForState, setLinesForState] = useState(lines)
    if (linesForState !== lines) {
        setLinesForState(lines)
        setExpandedGroups(new Set())
        setActiveHunk(0)
    }
    const summary = useMemo(() => summarizeDiff(lines), [lines])
    const { rows, hunkCount } = useMemo(
        () => buildRows(lines, expandedGroups),
        [lines, expandedGroups]
    )

    function jumpToHunk(target: number) {
        if (hunkCount === 0) return
        const clamped = ((target % hunkCount) + hunkCount) % hunkCount
        setActiveHunk(clamped)
        const element = containerRef.current?.querySelector(`[data-hunk-start="${clamped}"]`)
        element?.scrollIntoView({ block: 'center' })
        announce(`Change ${clamped + 1} of ${hunkCount}`)
    }

    const seenHunks = new Set<number>()

    return (
        <div className='tool-panel flex flex-col gap-3 p-3'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
                <p aria-live='polite' className='font-mono text-[11px] text-muted-foreground'>
                    <span className='text-foreground'>{leftLabel}</span> →{' '}
                    <span className='text-foreground'>{rightLabel}</span> · {summary.added} added ·{' '}
                    {summary.removed} removed · {plural(hunkCount, 'change')}
                </p>

                <div className='flex flex-wrap items-center gap-1'>
                    <SegmentedControl
                        label='Diff granularity'
                        value={granularity}
                        segments={GRANULARITIES}
                        onChange={setGranularity}
                    />
                    <Button
                        variant='outline'
                        size='icon'
                        tip='Previous change'
                        disabled={hunkCount <= 1}
                        onClick={() => jumpToHunk(activeHunk - 1)}
                    >
                        <ChevronUp aria-hidden className='size-3.5' />
                    </Button>
                    <Button
                        variant='outline'
                        size='icon'
                        tip='Next change'
                        disabled={hunkCount <= 1}
                        onClick={() => jumpToHunk(activeHunk + 1)}
                    >
                        <ChevronDown aria-hidden className='size-3.5' />
                    </Button>
                    <Button
                        variant='outline'
                        size='sm'
                        className='h-8 gap-1.5 px-2.5 font-mono text-[11px] font-normal'
                        data-tip={
                            inline
                                ? 'Show both sides next to each other'
                                : 'Show changes in one column'
                        }
                        data-tip-align='end'
                        onClick={() => setInline((value) => !value)}
                    >
                        {inline ? (
                            <Columns2 aria-hidden className='size-3.5' />
                        ) : (
                            <Rows3 aria-hidden className='size-3.5' />
                        )}
                        {inline ? 'Side by side' : 'Inline'}
                    </Button>
                </div>
            </div>

            <div
                ref={containerRef}
                className='max-h-[32rem] overflow-auto border border-(--color-border-subtle) bg-background/50 font-mono text-xs leading-relaxed outline-none focus-visible:border-foreground/45'
                tabIndex={0}
                role='region'
                aria-label='Diff content'
            >
                {summary.added + summary.removed === 0 ? (
                    <p className='px-3 py-8 text-center text-muted-foreground'>
                        Both versions are identical.
                    </p>
                ) : (
                    rows.map((row, index) => {
                        if (row.kind === 'collapsed') {
                            return (
                                <button
                                    key={`collapsed-${row.groupIndex}`}
                                    type='button'
                                    onClick={() => {
                                        containerRef.current?.focus({ preventScroll: true })
                                        setExpandedGroups((groups) => {
                                            const next = new Set(groups)
                                            next.add(row.groupIndex)
                                            return next
                                        })
                                        announce(`${row.count} lines expanded`)
                                    }}
                                    className='block w-full border-y border-(--color-border-subtle) bg-muted/40 px-3 py-1 text-center text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:border-foreground/45 focus-visible:outline-none'
                                >
                                    Expand {row.count} unchanged lines
                                </button>
                            )
                        }

                        const isHunkStart = row.hunk >= 0 && !seenHunks.has(row.hunk)
                        if (isHunkStart) seenHunks.add(row.hunk)
                        const hunkAttribute = isHunkStart ? { 'data-hunk-start': row.hunk } : {}

                        if (inline) {
                            return (
                                <Fragment key={index}>
                                    {row.left && (
                                        <div {...hunkAttribute}>
                                            <DiffCell
                                                line={row.left}
                                                counterpart={
                                                    row.left.type === 'equal' ? null : row.right
                                                }
                                                granularity={granularity}
                                            />
                                        </div>
                                    )}
                                    {row.right && row.right.type !== 'equal' && (
                                        <DiffCell
                                            line={row.right}
                                            counterpart={row.left}
                                            granularity={granularity}
                                        />
                                    )}
                                </Fragment>
                            )
                        }

                        return (
                            <div
                                key={index}
                                className='grid grid-cols-2 divide-x divide-(--color-border-subtle)'
                                {...hunkAttribute}
                            >
                                <DiffCell
                                    line={row.left}
                                    counterpart={row.left?.type === 'equal' ? null : row.right}
                                    granularity={granularity}
                                />
                                <DiffCell
                                    line={row.right?.type === 'equal' ? row.left : row.right}
                                    counterpart={row.right?.type === 'equal' ? null : row.left}
                                    granularity={granularity}
                                />
                            </div>
                        )
                    })
                )}
            </div>
        </div>
    )
}
