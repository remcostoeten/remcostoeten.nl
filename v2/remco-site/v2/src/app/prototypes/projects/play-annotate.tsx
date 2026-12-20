'use client'

import { useRef, useState, type PointerEvent } from 'react'

type Tool = 'box' | 'arrow' | 'step'

type Mark = {
    tool: Tool
    x1: number
    y1: number
    x2: number
    y2: number
}

const tools: readonly { name: Tool; label: string; path: string }[] = [
    { name: 'box', label: 'Box', path: 'M4 6h16v12H4z' },
    { name: 'arrow', label: 'Arrow', path: 'M5 19 19 5M9 5h10v10' },
    {
        name: 'step',
        label: 'Numbered step',
        path: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M10.5 9.5 12.5 8v8'
    }
]

const code = `pub fn logical_to_pixels(
    selection: LogicalRect,
    monitor_size: (i32, i32),
    frame_size: (u32, u32),
) -> Option<PixelRect> {
    if monitor_size.0 <= 0 {
        return None;
    }
    let scale = frame_size.0 as f64
        / monitor_size.0 as f64;`

const example: readonly Mark[] = [
    { tool: 'box', x1: 30, y1: 31, x2: 214, y2: 88 },
    { tool: 'arrow', x1: 252, y1: 138, x2: 219, y2: 93 },
    { tool: 'step', x1: 214, y1: 31, x2: 214, y2: 31 }
]

function Drawing({ mark, number }: { mark: Mark; number: number }) {
    const { tool, x1, y1, x2, y2 } = mark
    if (tool === 'box')
        return (
            <rect
                height={Math.abs(y2 - y1)}
                rx='2'
                width={Math.abs(x2 - x1)}
                x={Math.min(x1, x2)}
                y={Math.min(y1, y2)}
            />
        )
    if (tool === 'step')
        return (
            <g>
                <circle className='fill-orange-600 stroke-none' cx={x1} cy={y1} r='9' />
                <text
                    className='fill-white stroke-none text-[10px] font-medium'
                    dominantBaseline='central'
                    textAnchor='middle'
                    x={x1}
                    y={y1}
                >
                    {number}
                </text>
            </g>
        )
    const angle = Math.atan2(y2 - y1, x2 - x1)
    const wing = (turn: number) =>
        `${x2 - 9 * Math.cos(angle + turn)} ${y2 - 9 * Math.sin(angle + turn)}`
    return <path d={`M${x1} ${y1}L${x2} ${y2}M${wing(0.5)}L${x2} ${y2}L${wing(-0.5)}`} />
}

export function Annotate() {
    const [tool, setTool] = useState<Tool>('box')
    const [marks, setMarks] = useState(example)
    const [draft, setDraft] = useState<Mark | null>(null)
    const surface = useRef<SVGSVGElement>(null)
    const shown = draft ? [...marks, draft] : marks

    function at(event: PointerEvent) {
        const box = surface.current?.getBoundingClientRect()
        return { x: event.clientX - (box?.left ?? 0), y: event.clientY - (box?.top ?? 0) }
    }

    function onDown(event: PointerEvent<SVGSVGElement>) {
        if (event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        const { x, y } = at(event)
        setDraft({ tool, x1: x, y1: y, x2: x, y2: y })
    }

    function onMove(event: PointerEvent<SVGSVGElement>) {
        if (!draft) return
        const { x, y } = at(event)
        setDraft(
            tool === 'step' ? { tool, x1: x, y1: y, x2: x, y2: y } : { ...draft, x2: x, y2: y }
        )
    }

    function onUp() {
        if (!draft) return
        const drawn = Math.hypot(draft.x2 - draft.x1, draft.y2 - draft.y1) > 5
        if (draft.tool === 'step' || drawn) setMarks([...marks, draft])
        setDraft(null)
    }

    return (
        <div className='flex h-64 flex-col'>
            <div className='flex items-center gap-1 border-b border-(--color-border-subtle) p-1.5 text-xs'>
                {tools.map(({ name, label, path }) => (
                    <button
                        aria-label={label}
                        aria-pressed={tool === name}
                        className='grid size-7 cursor-pointer place-items-center rounded text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground aria-pressed:bg-(--color-button-bg-hover) aria-pressed:text-foreground'
                        key={name}
                        onClick={() => setTool(name)}
                        title={label}
                        type='button'
                    >
                        <svg
                            aria-hidden='true'
                            className='size-4'
                            fill='none'
                            stroke='currentColor'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth='1.75'
                            viewBox='0 0 24 24'
                        >
                            <path d={path} />
                        </svg>
                    </button>
                ))}
                <button
                    className='ml-auto cursor-pointer px-2 text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground disabled:cursor-default disabled:opacity-40'
                    disabled={marks.length === 0}
                    onClick={() => setMarks(marks.slice(0, -1))}
                    type='button'
                >
                    Undo
                </button>
                <button
                    className='cursor-pointer px-2 text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground disabled:cursor-default disabled:opacity-40'
                    disabled={marks.length === 0}
                    onClick={() => setMarks([])}
                    type='button'
                >
                    Clear
                </button>
            </div>
            <div className='relative flex-1 select-none'>
                <pre className='p-3 font-mono text-[10.5px]/[19px] text-muted-foreground [font-variant-ligatures:none]'>
                    {code}
                </pre>
                <svg
                    aria-label='Drawing area over a code sample'
                    className='absolute inset-0 size-full cursor-crosshair touch-none fill-none stroke-orange-600 stroke-2'
                    onPointerCancel={() => setDraft(null)}
                    onPointerDown={onDown}
                    onPointerMove={onMove}
                    onPointerUp={onUp}
                    ref={surface}
                    role='img'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                >
                    {shown.map((mark, index) => (
                        <Drawing
                            key={index}
                            mark={mark}
                            number={
                                shown.slice(0, index + 1).filter((item) => item.tool === 'step')
                                    .length
                            }
                        />
                    ))}
                </svg>
            </div>
        </div>
    )
}
