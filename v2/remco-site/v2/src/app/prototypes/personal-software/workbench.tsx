import type { CSSProperties, ReactNode } from 'react'

const ME = { x: 566, y: 168 }

type Tool = {
    name: string
    note: string
    x: number
    y: number
    label: { x: number; y: number }
    wire: string
    body: ReactNode
}

const tools: Tool[] = [
    {
        name: 'waaier',
        note: 'gpu floor 50%',
        x: 392,
        y: 84,
        label: { x: 392, y: 44 },
        wire: `M418 96 C 480 110, 520 130, ${ME.x - 8} ${ME.y - 10}`,
        body: (
            <>
                <circle className='psx-draw' pathLength={1} r={26} />
                <circle r={4} />
                <g className='wb-spin'>
                    {[0, 120, 240].map((angle) => (
                        <path
                            d='M0 -4 C 8 -10, 14 -16, 6 -22 C 0 -18, -2 -10, 0 -4'
                            key={angle}
                            transform={`rotate(${angle})`}
                        />
                    ))}
                </g>
            </>
        )
    },
    {
        name: 'kiekje',
        note: 'frozen frame',
        x: 712,
        y: 78,
        label: { x: 712, y: 36 },
        wire: `M672 96 C 640 120, 610 140, ${ME.x + 8} ${ME.y - 12}`,
        body: (
            <>
                <rect
                    className='psx-draw'
                    height={58}
                    pathLength={1}
                    rx={4}
                    width={84}
                    x={-42}
                    y={-29}
                />
                <rect className='wb-ants' height={26} width={40} x={-22} y={-12} />
                <path d='M-2 14 v6 M-5 17 h6' />
            </>
        )
    },
    {
        name: 'phonedrop',
        note: '26 MB idle',
        x: 724,
        y: 252,
        label: { x: 724, y: 306 },
        wire: `M700 240 C 660 220, 620 200, ${ME.x + 10} ${ME.y + 6}`,
        body: (
            <>
                <rect
                    className='psx-draw'
                    height={64}
                    pathLength={1}
                    rx={7}
                    width={36}
                    x={-18}
                    y={-32}
                />
                <circle cy={-22} r={2.5} />
                <circle className='wb-ping' cy={-22} r={2.5} />
                <path d='M-6 26 h12' />
            </>
        )
    },
    {
        name: 'kearn',
        note: 'Meta → Alt',
        x: 440,
        y: 262,
        label: { x: 440, y: 306 },
        wire: `M466 250 C 500 230, 530 200, ${ME.x - 6} ${ME.y + 10}`,
        body: (
            <>
                <rect
                    className='psx-draw'
                    height={44}
                    pathLength={1}
                    rx={6}
                    width={52}
                    x={-26}
                    y={-22}
                />
                <g className='wb-press'>
                    <rect height={30} rx={4} width={40} x={-20} y={-18} />
                    <text
                        className='font-mono'
                        fill='currentColor'
                        fontSize={10}
                        stroke='none'
                        textAnchor='middle'
                        y={1}
                    >
                        alt
                    </text>
                </g>
            </>
        )
    },
    {
        name: 'epicctl',
        note: 'wave 3 of 5',
        x: 236,
        y: 176,
        label: { x: 236, y: 130 },
        wire: `M290 178 C 380 190, 470 176, ${ME.x - 12} ${ME.y}`,
        body: (
            <>
                <rect
                    className='psx-draw'
                    height={64}
                    pathLength={1}
                    rx={4}
                    width={104}
                    x={-52}
                    y={-32}
                />
                <path d='M-52 -20 h104' />
                {[-8, 4, 16].map((line, index) => (
                    <path
                        className='wb-line'
                        d={`M-42 ${line} h${[58, 40, 70][index]}`}
                        key={line}
                        style={{ '--d': `${index * 500}ms` } as CSSProperties}
                    />
                ))}
            </>
        )
    }
]

/**
 * @name Workbench
 * @description Hero variant: the five tools from the post as line art, each wired to one cursor.
 * @example <Workbench />
 */
export function Workbench() {
    return (
        <svg
            aria-hidden='true'
            className='psx absolute inset-0 size-full text-foreground'
            fill='none'
            preserveAspectRatio='xMidYMin meet'
            stroke='currentColor'
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={1.2}
            viewBox='0 0 680 520'
        >
            <defs>
                <pattern height={24} id='wb-grid' patternUnits='userSpaceOnUse' width={24}>
                    <circle
                        cx={12}
                        cy={12}
                        fill='currentColor'
                        opacity={0.12}
                        r={0.8}
                        stroke='none'
                    />
                </pattern>
            </defs>
            <rect fill='url(#wb-grid)' height={520} stroke='none' width={680} />
            <g transform='translate(-112 0)'>
                {tools.map((tool, index) => (
                    <g className='wb-tool' key={tool.name}>
                        <path
                            className='wb-wire psx-fade'
                            d={tool.wire}
                            style={{ '--d': `${600 + index * 90}ms` } as CSSProperties}
                        />
                        <g
                            className='psx-fade'
                            style={{ '--d': `${index * 90}ms` } as CSSProperties}
                            transform={`translate(${tool.x} ${tool.y})`}
                        >
                            <rect
                                fill='transparent'
                                height={90}
                                stroke='none'
                                width={120}
                                x={-60}
                                y={-45}
                            />
                            {tool.body}
                        </g>
                        <g
                            className='psx-fade font-mono'
                            fontSize={10}
                            stroke='none'
                            style={{ '--d': `${300 + index * 90}ms` } as CSSProperties}
                        >
                            <text
                                className='wb-label'
                                textAnchor='middle'
                                x={tool.label.x}
                                y={tool.label.y}
                            >
                                <tspan fill='currentColor'>{tool.name}</tspan>
                                <tspan dx={6}>{tool.note}</tspan>
                            </text>
                        </g>
                    </g>
                ))}
                <g
                    className='psx-fade'
                    style={{ '--d': '900ms', color: 'var(--hot)' } as CSSProperties}
                    transform={`translate(${ME.x} ${ME.y})`}
                >
                    <circle className='wb-ping' r={6} />
                    <path
                        d='M0 0 L0 20 L5 15 L9 24 L12 22.5 L8 14 L15 14 Z'
                        fill='var(--color-page-bg)'
                        transform='translate(-3 -6)'
                    />
                    <text
                        className='font-mono'
                        fill='currentColor'
                        fontSize={10}
                        stroke='none'
                        x={18}
                        y={28}
                    >
                        users: 1
                    </text>
                </g>
            </g>
        </svg>
    )
}
