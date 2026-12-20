'use client'

import { useRef, useState, type KeyboardEvent } from 'react'

import { useInView } from '@/core/hooks/use-in-view'

import {
    GRAPH_WIDTH,
    type Branch,
    type BranchKind,
    type GitGraph as Graph
} from '../utils/git-graph-layout'

type Props = {
    graph: Graph
    repo: string
    title: string
}

const tones: Record<BranchKind, string> = {
    feat: '[--tone:var(--color-sky-600)] dark:[--tone:var(--color-sky-300)]',
    fix: '[--tone:var(--color-orange-600)] dark:[--tone:var(--color-orange-400)]',
    other: '[--tone:var(--muted-foreground)]'
}

const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }

function pullUrl(repo: string, branch: Branch) {
    return `https://github.com/remcostoeten/${repo}/pull/${branch.number}`
}

export function GitGraph({ graph, repo, title }: Props) {
    const stageRef = useRef<HTMLDivElement>(null)
    const shown = useInView(stageRef, { threshold: 0.35, once: true })
    const ordered = graph.branches.toSorted((a, b) => a.merge.x - b.merge.x)
    const latest = ordered[ordered.length - 1]
    const [picked, setPicked] = useState<number | null>(null)
    const active = ordered.find((branch) => branch.number === picked) ?? latest

    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key === 'Enter') {
            window.open(pullUrl(repo, active), '_blank', 'noopener')
            return
        }
        if (!(event.key in steps)) return
        event.preventDefault()
        const next = ordered.indexOf(active) + steps[event.key]
        setPicked(ordered[Math.max(0, Math.min(ordered.length - 1, next))].number)
    }

    return (
        <div
            aria-label={`The last ${ordered.length} merged pull requests of ${title}. Use the left and right arrow keys to read them and Enter to open one.`}
            className='group/graph outline-none'
            data-picked={picked === null ? undefined : ''}
            data-shown={shown ? '' : undefined}
            onBlur={() => setPicked(null)}
            onFocus={() => setPicked((value) => value ?? latest.number)}
            onKeyDown={onKeyDown}
            onPointerLeave={() => setPicked(null)}
            ref={stageRef}
            role='group'
            tabIndex={0}
        >
            <div className='relative flex justify-end overflow-hidden mask-[linear-gradient(to_right,transparent,#000_18%)]'>
                <svg
                    aria-hidden='true'
                    className='shrink-0 transition-[clip-path] duration-1400 ease-[cubic-bezier(0.45,0,0.15,1)] [clip-path:inset(0_55%_0_0)] group-data-shown/graph:[clip-path:inset(0)]'
                    fill='none'
                    height={graph.height}
                    viewBox={`0 0 ${GRAPH_WIDTH} ${graph.height}`}
                    width={GRAPH_WIDTH}
                >
                    <path
                        className='stroke-foreground/70'
                        d={`M0 ${graph.trunk}H${GRAPH_WIDTH}`}
                        strokeWidth='1.5'
                    />
                    {graph.branches.map((branch) => (
                        <a
                            className={`group/branch cursor-pointer transition-opacity duration-150 group-data-picked/graph:opacity-35 data-active:opacity-100 ${tones[branch.kind]}`}
                            data-active={branch.number === picked ? '' : undefined}
                            href={pullUrl(repo, branch)}
                            key={branch.number}
                            onPointerEnter={() => setPicked(branch.number)}
                            rel='noopener'
                            tabIndex={-1}
                            target='_blank'
                        >
                            <path
                                d={branch.path}
                                pointerEvents='all'
                                stroke='transparent'
                                strokeWidth='10'
                            />
                            <path
                                className='stroke-(--tone)/70 transition-[stroke] duration-150 group-data-active/branch:stroke-(--tone)'
                                d={branch.path}
                                strokeWidth='1.5'
                            />
                            {[...branch.commits, branch.merge].map((point) => (
                                <circle
                                    className='fill-(--color-project-card-inner) stroke-(--tone) transition-[fill] duration-150 group-data-active/branch:fill-(--tone)'
                                    cx={point.x}
                                    cy={point.y}
                                    key={`${point.x}-${point.y}`}
                                    r='2.75'
                                    strokeWidth='1.5'
                                />
                            ))}
                        </a>
                    ))}
                    {graph.direct.map((x) => (
                        <circle
                            className='fill-foreground/60'
                            cx={x}
                            cy={graph.trunk}
                            key={x}
                            r='1.5'
                        />
                    ))}
                    {graph.releases.map(({ x, label }) => (
                        <g key={x}>
                            <path
                                className='fill-foreground'
                                d={`M${x} ${graph.trunk - 5}l5 5l-5 5l-5-5z`}
                            />
                            {label ? (
                                <text
                                    className='fill-muted-foreground font-mono text-[9px]'
                                    textAnchor='middle'
                                    x={x}
                                    y={graph.trunk + 24}
                                >
                                    {label}
                                </text>
                            ) : null}
                        </g>
                    ))}
                </svg>
            </div>
            <p
                aria-live='polite'
                className='flex items-baseline gap-2 border-y border-(--color-border-subtle) px-3.5 py-2 font-mono text-[10px]/4 text-muted-foreground'
            >
                <span className={`text-(--tone) ${tones[active.kind]}`}>#{active.number}</span>
                <span className='min-w-0 flex-1 truncate text-foreground'>{active.title}</span>
                <span className='max-sm:hidden'>+{active.additions.toLocaleString('en')}</span>
                <span className='tabular-nums'>{active.date}</span>
            </p>
        </div>
    )
}
