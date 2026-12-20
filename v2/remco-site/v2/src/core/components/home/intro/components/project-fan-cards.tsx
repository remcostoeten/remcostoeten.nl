'use client'

import { useLayoutEffect, useRef, useState } from 'react'

import { projectFanPlacements } from '../data/intro-data'
import {
    doraEngine,
    doraLinks,
    doraQuery,
    doraTables,
    noteLines,
    spoarRoutes,
    visitorBars,
    type NoteLine
} from '../data/scene-data'
import { fanStyle } from '../utils/fan-style'

const sceneClass = 'absolute top-0 left-0 block h-[189px] w-[336px] origin-top-left overflow-hidden'
const glowClass =
    'pointer-events-none absolute inset-0 bg-[radial-gradient(90%_80%_at_25%_-15%,rgb(255_255_255/0.07),transparent_60%)]'
const panelClass = 'border border-(--color-border-subtle) bg-(--color-card-bg)'
// Matches SQL keywords, or a one-letter table alias followed by a dot.
const keywordPattern = /\b(select|from|join|on|group by|sum|count)\b|\b([uop])\./g
const tableHeight = 22
const columnHeight = 16
const tableWidth = 92

type BeamProps = {
    color: string
}

function Beam({ color }: BeamProps) {
    return (
        <span
            aria-hidden='true'
            className='pointer-events-none absolute inset-x-px top-0 z-10 h-8 overflow-hidden'
        >
            <span className='absolute top-0 left-[8%] h-full w-[45%] animate-[beam-drift_7s_cubic-bezier(0.45,0,0.15,1)_infinite_alternate]'>
                <span
                    className='absolute inset-x-0 top-0 h-px'
                    style={{
                        background: `linear-gradient(90deg,transparent,${color},transparent)`
                    }}
                />
                <span
                    className='absolute inset-0'
                    style={{
                        background: `radial-gradient(50% 100% at 50% 0%,color-mix(in oklab,${color} 14%,transparent),transparent)`
                    }}
                />
            </span>
        </span>
    )
}

type NoteRowProps = {
    line: NoteLine
    last: boolean
}

function NoteRow({ line, last }: NoteRowProps) {
    const parts = line.parts.filter(([kind]) => kind !== 'syntax')
    return (
        <span
            className={
                line.type === 'heading'
                    ? 'block pb-1 text-[16px] leading-[1.3] tracking-tight'
                    : 'block'
            }
        >
            {line.type === 'todo' ? (
                <span
                    className={`mr-2 inline-flex size-[11px] translate-y-[2px] items-center justify-center rounded-[3px] border ${line.done ? 'border-[#e8a54b] bg-[#e8a54b]' : 'border-muted-foreground/60'}`}
                >
                    {line.done ? (
                        <svg
                            className='size-[8px] text-black'
                            fill='none'
                            stroke='currentColor'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth='4'
                            viewBox='0 0 24 24'
                        >
                            <path d='m5 12 5 5 9-10' />
                        </svg>
                    ) : null}
                </span>
            ) : null}
            {parts.map(([kind, text], index) => {
                const strong = kind === 'bold' || line.type === 'heading'
                const struck = line.done && index === parts.length - 1
                return (
                    <span
                        className={`whitespace-pre-wrap ${strong ? 'font-semibold text-foreground' : ''} ${struck ? 'text-muted-foreground/50 line-through' : ''}`}
                        key={index}
                    >
                        {text}
                    </span>
                )
            })}
            {last ? (
                <span className='ml-px inline-block h-[1.1em] w-px translate-y-[2px] animate-pulse bg-[#e8a54b]' />
            ) : null}
        </span>
    )
}

function NotesScene() {
    return (
        <span className={sceneClass}>
            <span className={glowClass} />
            <span className='absolute top-[26px] left-[34px] block h-[200px] w-[330px] [mask-image:linear-gradient(to_bottom,black_62%,transparent_88%)]'>
                <Beam color='#e8a54b' />
                <span
                    className={`flex size-full flex-col overflow-hidden rounded-[10px] ${panelClass}`}
                >
                    <span className='flex h-[30px] shrink-0 items-center gap-2.5 border-b border-(--color-border-subtle) px-3.5'>
                        <span className='font-jetbrains_mono text-[10px] text-foreground/80'>
                            weekly-notes.md
                        </span>
                        <span className='h-3 w-px bg-(--color-border-subtle)' />
                        <span className='flex h-2.5 items-end gap-[1.5px]'>
                            {Array.from({ length: 10 }, (_, index) => (
                                <span
                                    className='h-full w-[2px] origin-bottom rounded-full bg-[#e8a54b]'
                                    key={index}
                                    style={{ scale: '1 0.4' }}
                                />
                            ))}
                        </span>
                        <span className='font-jetbrains_mono text-[10px] text-muted-foreground'>
                            <span className='text-foreground tabular-nums'>0.6</span> ms
                        </span>
                    </span>
                    <span className='block flex-1 space-y-[5px] px-4 pt-3.5 text-[12px] leading-[1.55] text-muted-foreground'>
                        {noteLines.map((line, index) => (
                            <NoteRow
                                key={index}
                                last={index === noteLines.length - 1}
                                line={line}
                            />
                        ))}
                    </span>
                </span>
            </span>
        </span>
    )
}

function TableIcon() {
    return (
        <svg
            className='size-2.5 shrink-0 text-muted-foreground'
            fill='none'
            stroke='currentColor'
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth='2.4'
            viewBox='0 0 24 24'
        >
            <rect height='16' rx='2' width='18' x='3' y='4' />
            <path d='M3 10h18M9 10v10' />
        </svg>
    )
}

function ShieldIcon() {
    return (
        <svg
            className='size-3.5'
            fill='none'
            stroke='currentColor'
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth='2'
            viewBox='0 0 24 24'
        >
            <path d='M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6Z' />
            <path d='m9 12 2 2 4-4' />
        </svg>
    )
}

function highlightSql(text: string) {
    const nodes: React.ReactNode[] = []
    let cursor = 0
    for (const match of text.matchAll(keywordPattern)) {
        const start = match.index ?? 0
        nodes.push(text.slice(cursor, start))
        nodes.push(
            match[1] ? (
                <span className='text-sky-400' key={start}>
                    {match[1]}
                </span>
            ) : (
                <span key={start}>
                    <span className='text-violet-300'>{match[2]}</span>.
                </span>
            )
        )
        cursor = start + match[0].length
    }
    nodes.push(text.slice(cursor))
    return nodes
}

function anchor(table: string, column: string) {
    const found = doraTables.find((entry) => entry.name === table)
    if (!found) return { x: 0, y: 0, center: 0 }
    const row = found.columns.findIndex(([name]) => name === column)
    return {
        x: found.x,
        y: found.y + tableHeight + row * columnHeight + columnHeight / 2,
        center: found.x + tableWidth / 2
    }
}

function linkGeometry(index: number) {
    const [[fromTable, fromColumn], [toTable, toColumn]] = doraLinks[index]
    const start = anchor(fromTable, fromColumn)
    const end = anchor(toTable, toColumn)
    const forward = start.center < end.center
    const x1 = start.x + (forward ? tableWidth : 0)
    const x2 = end.x + (forward ? 0 : tableWidth)
    const bend = Math.max(16, Math.abs(x2 - x1) / 2) * (forward ? 1 : -1)
    return {
        path: `M${x1} ${start.y} C${x1 + bend} ${start.y} ${x2 - bend} ${end.y} ${x2} ${end.y}`,
        ends: [
            [x1, start.y],
            [x2, end.y]
        ]
    }
}

function DbScene() {
    const litColumns: readonly string[] = doraQuery.litColumns
    const litTables: readonly string[] = doraQuery.litTables
    return (
        <span className={sceneClass}>
            <span className={glowClass} />
            <svg
                className='pointer-events-none absolute inset-0 size-full overflow-visible'
                viewBox='0 0 336 189'
            >
                {doraLinks.map((_, index) => {
                    const { path, ends } = linkGeometry(index)
                    const lit = index === doraQuery.litLink
                    return (
                        <g key={index}>
                            <path
                                className='text-muted-foreground/35'
                                d={path}
                                fill='none'
                                stroke='currentColor'
                                strokeDasharray='3 3'
                                strokeWidth='1'
                            />
                            {lit ? (
                                <path
                                    className='animate-[dash-flow_0.9s_linear_infinite]'
                                    d={path}
                                    fill='none'
                                    stroke='#3b82f6'
                                    strokeDasharray='4 6'
                                    strokeLinecap='round'
                                    strokeWidth='1.4'
                                />
                            ) : null}
                            {ends.map(([cx, cy]) => (
                                <circle
                                    className={lit ? 'fill-[#3b82f6]' : 'fill-muted-foreground/50'}
                                    cx={cx}
                                    cy={cy}
                                    key={`${cx}-${cy}`}
                                    r='2'
                                />
                            ))}
                        </g>
                    )
                })}
            </svg>
            {doraTables.map((table) => (
                <span
                    className={`absolute block w-[92px] rounded-lg ${panelClass} ${litTables.includes(table.name) ? 'border-[#3b82f6]/70' : ''}`}
                    key={table.name}
                    style={{ left: table.x, top: table.y }}
                >
                    <span className='flex h-[22px] items-center gap-1 border-b border-(--color-border-subtle) px-2 font-jetbrains_mono text-[10px] text-foreground'>
                        <TableIcon />
                        {table.name}
                        <span className='ml-auto text-[8.5px] text-muted-foreground/60'>
                            {table.rows}
                        </span>
                    </span>
                    {table.columns.map(([column, key]) => (
                        <span
                            className={`flex h-4 items-center justify-between px-2 font-jetbrains_mono text-[9.5px] last:rounded-b-lg ${litColumns.includes(`${table.name}.${column}`) ? 'bg-[#3b82f6]/15 text-foreground' : 'text-muted-foreground'}`}
                            key={column}
                        >
                            <span>{column}</span>
                            <span
                                className={`text-[8.5px] ${key === 'PK' ? 'text-[#e8a54b]' : 'text-[#3b82f6]'}`}
                            >
                                {key}
                            </span>
                        </span>
                    ))}
                </span>
            ))}
            <span className='absolute top-[12px] left-[12px] z-20 block w-[312px]'>
                <Beam color='#3b82f6' />
                <span className={`flex h-[28px] items-center gap-2 rounded-lg px-2 ${panelClass}`}>
                    <span className='flex shrink-0 items-center gap-1 rounded-[4px] bg-(--color-tag-bg) px-1.5 py-[2px] font-jetbrains_mono text-[9px] text-muted-foreground'>
                        <span
                            className='size-[5px] rounded-full'
                            style={{ background: doraEngine[1] }}
                        />
                        <span>{doraEngine[0]}</span>
                    </span>
                    <span className='flex min-w-0 flex-1 justify-end overflow-hidden font-jetbrains_mono text-[10px] whitespace-nowrap text-muted-foreground'>
                        <span className='shrink-0'>
                            {highlightSql(doraQuery.text)}
                            <span className='ml-px inline-block h-[11px] w-px translate-y-[2px] animate-pulse bg-foreground' />
                        </span>
                        <span className='flex-1' />
                    </span>
                    <span className='shrink-0 rounded-[4px] border border-(--color-border-subtle) px-1.5 py-[2px] font-jetbrains_mono text-[9px] text-muted-foreground'>
                        ⌘↵
                    </span>
                </span>
            </span>
            <span
                className={`absolute top-[128px] left-[212px] z-20 block w-[112px] rounded-lg ${panelClass}`}
            >
                <span className='flex h-[22px] items-center justify-between border-b border-(--color-border-subtle) px-2 font-jetbrains_mono text-[9.5px]'>
                    <span className='text-foreground'>{doraQuery.title}</span>
                    <span className='text-emerald-400'>{doraQuery.meta}</span>
                </span>
                <span className='block py-1 font-jetbrains_mono text-[9.5px] text-muted-foreground'>
                    {doraQuery.rows.map(([label, value]) => (
                        <span className='flex justify-between gap-2 px-2 py-[2px]' key={label}>
                            <span className='truncate'>{label}</span>
                            <span className='text-foreground'>{value}</span>
                        </span>
                    ))}
                </span>
            </span>
        </span>
    )
}

type Box = {
    x: number
    y: number
    width: number
    height: number
}

function offsetIn(scene: HTMLElement, element: HTMLElement): Box {
    let x = 0
    let y = 0
    let node: Element | null = element
    while (node instanceof HTMLElement && node !== scene) {
        x += node.offsetLeft
        y += node.offsetTop
        node = node.offsetParent
    }
    return { x, y, width: element.offsetWidth, height: element.offsetHeight }
}

function bezier(from: { x: number; y: number }, to: { x: number; y: number }, lift: number) {
    return `M${from.x} ${from.y} C${from.x + lift} ${from.y + Math.abs(lift)} ${to.x - Math.abs(lift)} ${to.y} ${to.x} ${to.y}`
}

function ChartScene() {
    const sceneRef = useRef<HTMLSpanElement>(null)
    const browserRef = useRef<HTMLSpanElement>(null)
    const nodeRef = useRef<HTMLSpanElement>(null)
    const barsRef = useRef<HTMLSpanElement>(null)
    const [pipes, setPipes] = useState<readonly string[]>([])

    useLayoutEffect(() => {
        const scene = sceneRef.current
        const browser = browserRef.current
        const node = nodeRef.current
        const bars = barsRef.current
        if (!scene || !browser || !node || !bars) return
        const box = offsetIn(scene, browser)
        const hubBox = offsetIn(scene, node)
        const hub = { x: hubBox.x + hubBox.width / 2, y: hubBox.y + hubBox.height / 2 }
        const dash = offsetIn(scene, bars)
        setPipes([
            bezier({ x: box.x + box.width, y: box.y + box.height * 0.7 }, hub, 24),
            bezier(hub, { x: dash.x, y: dash.y + dash.height / 2 }, 24)
        ])
    }, [])

    return (
        <span className={sceneClass} ref={sceneRef}>
            <span className={glowClass} />
            <svg
                className='pointer-events-none absolute inset-0 size-full overflow-visible'
                viewBox='0 0 336 189'
            >
                {pipes.map((path) => (
                    <path
                        className='text-muted-foreground/35'
                        d={path}
                        fill='none'
                        key={path}
                        stroke='currentColor'
                        strokeDasharray='2 3'
                        strokeWidth='1'
                    />
                ))}
            </svg>
            <span className='absolute top-[18px] left-[12px] block h-[124px] w-[152px]'>
                <span
                    className={`flex size-full flex-col overflow-hidden rounded-lg ${panelClass}`}
                >
                    <span className='flex h-[22px] shrink-0 items-center border-b border-(--color-border-subtle) px-2'>
                        <span className='min-w-0 flex-1 truncate font-jetbrains_mono text-[9px] text-muted-foreground'>
                            remcostoeten.nl
                            <span className='text-foreground'>{spoarRoutes[0].path}</span>
                        </span>
                    </span>
                    <span className='relative block flex-1 p-2.5' ref={browserRef}>
                        <span className='flex gap-2'>
                            {spoarRoutes.map((route, index) => (
                                <span
                                    className={`text-[9.5px] ${index === 0 ? 'text-foreground' : 'text-muted-foreground'}`}
                                    key={route.path}
                                >
                                    {route.label}
                                </span>
                            ))}
                        </span>
                        <span className='mt-2.5 block space-y-1.5'>
                            <span className='block h-2.5 w-3/4 rounded-full bg-muted-foreground/40' />
                            <span className='block h-1.5 w-full rounded-full bg-(--color-border-subtle)' />
                            <span className='block h-1.5 w-5/6 rounded-full bg-(--color-border-subtle)' />
                            <span className='flex gap-1.5 pt-1'>
                                <span className='h-4 w-11 rounded-[3px] bg-[#34d399]/50' />
                                <span className='h-4 w-11 rounded-[3px] bg-(--color-border-subtle)' />
                            </span>
                        </span>
                        <svg
                            className='pointer-events-none absolute top-0 left-0 size-3.5 text-foreground'
                            style={{ translate: '110px 70px' }}
                            viewBox='0 0 24 24'
                        >
                            <path
                                d='M5 3l14 8-6.5 1.5L9 19Z'
                                fill='currentColor'
                                stroke='var(--color-page-bg)'
                                strokeLinejoin='round'
                                strokeWidth='1.5'
                            />
                        </svg>
                    </span>
                </span>
            </span>
            <span className='absolute top-[150px] left-[183px] z-10 block'>
                <span className='absolute -top-[15px] -left-[15px] flex w-[30px] flex-col items-center'>
                    <span
                        className={`flex size-[30px] items-center justify-center rounded-full text-muted-foreground ${panelClass}`}
                        ref={nodeRef}
                    >
                        <ShieldIcon />
                    </span>
                    <span className='mt-1 font-jetbrains_mono text-[9px] whitespace-nowrap text-muted-foreground'>
                        anonymise
                    </span>
                </span>
            </span>
            <span className='absolute top-[16px] left-[204px] block h-[200px] w-[120px] [mask-image:linear-gradient(to_bottom,black_70%,transparent_92%)]'>
                <Beam color='#34d399' />
                <span className={`flex size-full flex-col rounded-lg p-2.5 ${panelClass}`}>
                    <span className='block font-jetbrains_mono text-[9px] tracking-wider text-muted-foreground uppercase'>
                        Visitors today
                    </span>
                    <span className='mt-0.5 flex items-baseline gap-1.5'>
                        <span className='text-[22px] leading-none font-semibold tracking-tight text-foreground tabular-nums'>
                            1,284
                        </span>
                        <span className='font-jetbrains_mono text-[9px] text-emerald-400'>+8%</span>
                    </span>
                    <span className='mt-3 flex h-[46px] items-end gap-[2px]' ref={barsRef}>
                        {visitorBars.map((value, index) => (
                            <span
                                className={`h-full flex-1 origin-bottom rounded-t-[2px] ${index === visitorBars.length - 1 ? 'bg-[#34d399]' : 'bg-(--color-border-subtle)'}`}
                                key={index}
                                style={{ scale: `1 ${value}` }}
                            />
                        ))}
                    </span>
                    <span className='mt-2.5 block space-y-[2px]'>
                        {spoarRoutes.map((route) => (
                            <span
                                className='flex items-center justify-between rounded-[3px] px-1 py-[1.5px] font-jetbrains_mono text-[9.5px] text-muted-foreground'
                                key={route.path}
                            >
                                <span>{route.path}</span>
                                <span className='tabular-nums'>{route.count}</span>
                            </span>
                        ))}
                    </span>
                </span>
            </span>
        </span>
    )
}

const scenes = [NotesScene, DbScene, ChartScene]

export function ProjectFanCards() {
    return projectFanPlacements.map((placement, index) => {
        const Scene = scenes[index]
        return (
            <span
                className='fan-card bg-(--color-project-card-inner)'
                key={index}
                style={fanStyle(placement)}
            >
                <span className='absolute top-0 left-0 h-[189px] w-[336px] origin-top-left scale-[0.2857]'>
                    <Scene />
                </span>
            </span>
        )
    })
}
