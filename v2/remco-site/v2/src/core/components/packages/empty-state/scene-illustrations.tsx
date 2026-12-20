'use client'

import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react'

import { easeOut, useIllustrationMotion, type IllustrationMotion } from './illustration-motion'
import type { IllustrationProps } from './illustrations'
import {
    dim,
    drawn,
    easedTime,
    flash,
    sampled,
    sceneMotion,
    type Scene,
    type SceneTrack
} from './scene-motion'

type Point = readonly [x: number, y: number, z?: number]

type PathProps = ComponentPropsWithoutRef<'path'>

type SceneFrameProps = IllustrationProps & {
    id: string
    motion: IllustrationMotion
}

type PartProps = {
    name: string
    transform?: string
    opacity?: number
    children: ReactNode
}

type FaceProps = Omit<PathProps, 'points'> & {
    points: readonly Point[]
}

type BoxProps = {
    at: readonly [x: number, y: number, z: number]
    size: readonly [w: number, d: number, h: number]
}

type ShadeProps = ComponentPropsWithoutRef<'ellipse'> & {
    id: string
}

const tokens =
    '[--esi-accent:var(--es-accent,rgb(255_140_60))] [--esi-raised:color-mix(in_srgb,var(--es-foreground)_7%,var(--es-background))] [--esi-top:color-mix(in_srgb,var(--es-foreground)_9%,var(--es-surface))] [--esi-left:color-mix(in_srgb,var(--es-foreground)_5%,var(--es-surface))] [--esi-right:color-mix(in_srgb,var(--es-foreground)_2%,var(--es-surface))]'

const edge = { strokeOpacity: 0.5 }
const soft = { strokeOpacity: 0.35 }
const faint = { strokeOpacity: 0.2 }
const bold = { strokeOpacity: 0.8, strokeWidth: 1 }
const ghost = { strokeOpacity: 0.42, strokeDasharray: '2 2', strokeLinecap: 'butt' } as const
const undrawn = {
    pathLength: 1,
    strokeDasharray: '1 2',
    strokeDashoffset: 1,
    strokeLinecap: 'butt'
} as const
const steady = { vectorEffect: 'non-scaling-stroke' } as const
const dot = { fill: 'currentColor', fillOpacity: 0.5, stroke: 'none' }
const tint = { fill: 'currentColor', fillOpacity: 0.07, stroke: 'none' }

const top = 'fill-(--esi-top)'
const left = 'fill-(--esi-left)'
const right = 'fill-(--esi-right)'
const back = 'fill-(--es-background)'
const raised = 'fill-(--esi-raised)'
const hit = 'fill-(--esi-accent) stroke-none'

function round(value: number) {
    return Number(value.toFixed(2))
}

function at(x: number, y: number, z = 0) {
    return `${round(x - y)} ${round((x + y) / 2 - z)}`
}

function run(...points: readonly Point[]) {
    return `M${points.map(([x, y, z]) => at(x, y, z)).join('L')}`
}

function floor(x: number, y: number, z: number) {
    return `matrix(1 .5 -1 .5 ${at(x, y, z)})`
}

function wall(x: number, y: number, z: number) {
    return `matrix(1 .5 0 1 ${at(x, y, z)})`
}

function move(x: number, y: number) {
    return `translate(${round(x)}px, ${round(y)}px)`
}

function shift(x: number, y: number): Keyframe {
    return { transform: move(x, y) }
}

function turn(angle: number): Keyframe {
    return { transform: `rotate(${angle}deg)` }
}

function degrees(slope: number) {
    return `${((Math.atan(slope) * 180) / Math.PI).toFixed(3)}deg`
}

function SceneFrame({
    id,
    motion,
    loop: looping = false,
    className = '',
    children,
    ...props
}: SceneFrameProps) {
    const ref = useIllustrationMotion(motion)

    return (
        <div
            {...props}
            ref={ref}
            className={`h-29 w-45 text-current ${tokens} ${className}`}
            data-loop={looping === true ? 'float' : looping || undefined}
            aria-hidden='true'
        >
            <svg
                viewBox='0 0 180 116'
                fill='none'
                stroke='currentColor'
                strokeWidth='0.75'
                strokeLinecap='round'
                strokeLinejoin='round'
                className='block size-full overflow-visible'
            >
                <defs>
                    <linearGradient id={`${id}s`} x1='0' y1='0' x2='0' y2='1'>
                        <stop className='[stop-color:var(--esi-raised)]' offset='0' />
                        <stop className='[stop-color:var(--es-background)]' offset='1' />
                    </linearGradient>
                    <filter id={`${id}b`} x='-50%' y='-50%' width='200%' height='200%'>
                        <feGaussianBlur stdDeviation='3' />
                    </filter>
                </defs>
                {children}
            </svg>
        </div>
    )
}

function Part({ name, transform, opacity, children }: PartProps) {
    return (
        <g data-a={name} style={{ transform, opacity }}>
            {children}
        </g>
    )
}

function Face({ points, ...props }: FaceProps) {
    return <path {...edge} {...props} d={`${run(...points)}Z`} />
}

function Edge({ points, ...props }: FaceProps) {
    return <path {...faint} {...props} d={run(...points)} />
}

function Shade({ id, ...props }: ShadeProps) {
    return <ellipse {...tint} {...props} filter={`url(#${id}b)`} />
}

function Box({ at: [x, y, z], size: [w, d, h] }: BoxProps) {
    const [r, f, t] = [x + w, y + d, z + h]
    return (
        <>
            <Face
                className={left}
                points={[
                    [x, f, t],
                    [r, f, t],
                    [r, f, z],
                    [x, f, z]
                ]}
            />
            <Face
                className={right}
                points={[
                    [r, y, t],
                    [r, f, t],
                    [r, f, z],
                    [r, y, z]
                ]}
            />
            <Face
                className={top}
                points={[
                    [x, y, t],
                    [r, y, t],
                    [r, f, t],
                    [x, f, t]
                ]}
            />
        </>
    )
}

const seesaw = {
    plankTop: (k: number) => `skewY(${degrees(k / 2)}) scaleY(${round(1 + k)})`,
    plankFront: (k: number) => `translateY(${round(6 * k)}px) skewY(${degrees(k)})`,
    plankEnd: (k: number) => `translateY(${round(38 * k)}px)`,
    far: (k: number) => `translateY(${round(-31 * k)}px)`,
    near: (k: number) => `translateY(${round(31 * k)}px)`
}
const seesawParts = ['plankTop', 'plankFront', 'plankEnd', 'far', 'near'] as const
const seesawRest = 0.36

function tilt(
    frames: readonly (readonly [time: number, tilt: number, easing?: string])[]
): SceneTrack[] {
    return seesawParts.map((part) => [
        part,
        frames.map(([time, k, easing]) => [time, { transform: seesaw[part](k) }, easing] as const)
    ])
}

const members: Scene = {
    loop: {
        duration: 6200,
        tracks: () => [
            ...tilt([
                [600, 0.36],
                [1400, 0.04],
                [2100, 0.36, easeOut],
                [2340, 0.29],
                [2640, 0.36],
                [3000, 0.36],
                [3600, 0.16],
                [4200, 0.36, easeOut],
                [4400, 0.33],
                [4660, 0.36]
            ]),
            [
                'ghost',
                [
                    [700, { opacity: 1 }],
                    [1400, { opacity: 0.45 }],
                    [2100, { opacity: 1 }]
                ]
            ]
        ]
    },
    response: {
        duration: 3600,
        tracks: () => [
            [
                'friend',
                [
                    [0, { ...shift(0, -26), opacity: 0 }, easeOut],
                    [160, { ...shift(0, -24), opacity: 1 }],
                    [480, { ...shift(0, 0), opacity: 1 }],
                    [2700, { ...shift(0, 0), opacity: 1 }, 'ease'],
                    [2950, { ...shift(0, 0), opacity: 0 }]
                ]
            ],
            dim('ghost', 300, 2800),
            ...tilt([
                [440, 0.36],
                [960, -0.12],
                [1280, 0.06],
                [1560, -0.02],
                [1800, 0],
                [2850, 0],
                [3500, 0.36]
            ]),
            flash('level', 1500, 2500)
        ]
    }
}
const animateMembers = sceneMotion(members)

function Person(props: PathProps) {
    return (
        <path
            {...props}
            d='M-6 -1.5C-6 -9 -4 -12.5 0 -12.5S6 -9 6 -1.5A6 3 0 0 1 -6 -1.5ZM-4.2 -17A4.2 4.2 0 1 1 4.2 -17A4.2 4.2 0 1 1 -4.2 -17Z'
        />
    )
}

export function MembersIllustration(props: IllustrationProps) {
    const id = useId()
    const sheet = `url(#${id}s)`
    return (
        <SceneFrame {...props} id={id} motion={animateMembers}>
            <g transform='translate(90 60)'>
                <Shade id={id} cx='2' cy='24' rx='42' ry='10' />
                <Face
                    className={right}
                    points={[
                        [0, 6, 0],
                        [9, 6, -15],
                        [9, -6, -15],
                        [0, -6, 0]
                    ]}
                />
                <Face
                    className={left}
                    points={[
                        [-9, 6, -15],
                        [9, 6, -15],
                        [0, 6, 0]
                    ]}
                />
                <circle {...soft} className={back} cx='-6' cy='10.6' r='2' />
                <Part name='level' opacity={0}>
                    <circle className={hit} cx='-6' cy='10.6' r='2' />
                </Part>
                <g transform='translate(0 -3)'>
                    <Part name='plankTop' transform={seesaw.plankTop(seesawRest)}>
                        <Face
                            className={top}
                            points={[
                                [-38, -6],
                                [38, -6],
                                [38, 6],
                                [-38, 6]
                            ]}
                        />
                        <Edge
                            points={[
                                [-21, -6],
                                [-21, 6]
                            ]}
                        />
                        <Edge
                            points={[
                                [21, -6],
                                [21, 6]
                            ]}
                        />
                    </Part>
                </g>
                <Part name='plankFront' transform={seesaw.plankFront(seesawRest)}>
                    <Face
                        className={left}
                        points={[
                            [-38, 6, 3],
                            [38, 6, 3],
                            [38, 6, 0],
                            [-38, 6, 0]
                        ]}
                    />
                </Part>
                <Part name='plankEnd' transform={seesaw.plankEnd(seesawRest)}>
                    <Face
                        className={right}
                        points={[
                            [38, -6, 3],
                            [38, 6, 3],
                            [38, 6, 0],
                            [38, -6, 0]
                        ]}
                    />
                </Part>
                <g transform='translate(-31 -18.5)'>
                    <Part name='far' transform={seesaw.far(seesawRest)}>
                        <Part name='ghost'>
                            <Person {...ghost} />
                        </Part>
                        <Part name='friend' opacity={0}>
                            <Person {...edge} fill={sheet} />
                        </Part>
                    </Part>
                </g>
                <g transform='translate(31 12.5)'>
                    <Part name='near' transform={seesaw.near(seesawRest)}>
                        <Person {...edge} fill={sheet} />
                    </Part>
                </g>
            </g>
        </SceneFrame>
    )
}

const receipt = `M1 0V-38${'l2 -2l2 2'.repeat(8)}V0Z`
const receiptIn = move(0, 31)

const invoices: Scene = {
    loop: {
        duration: 6400,
        tracks: () => [
            flash('led', 500, 2000),
            [
                'paper',
                [
                    [600, { ...shift(0, 31), opacity: 1 }],
                    [920, { ...shift(0, 21), opacity: 1 }],
                    [1060, { ...shift(0, 21), opacity: 1 }],
                    [1380, { ...shift(0, 10), opacity: 1 }],
                    [1520, { ...shift(0, 10), opacity: 1 }],
                    [1900, { ...shift(0, 0), opacity: 1 }],
                    [3700, { ...shift(0, 0), opacity: 1 }, easeOut],
                    [4200, { ...shift(0, -9), opacity: 0 }, 'linear'],
                    [4201, { ...shift(0, 42), opacity: 0 }, 'linear'],
                    [4202, { ...shift(0, 42), opacity: 1 }],
                    [4700, { ...shift(0, 42), opacity: 1 }],
                    [5100, { ...shift(0, 31), opacity: 1 }]
                ]
            ]
        ]
    },
    response: {
        duration: 3200,
        tracks: () => [
            flash('led', 0, 1300),
            [
                'paper',
                [
                    [80, { ...shift(0, 31), opacity: 1 }],
                    [900, { ...shift(0, 0), opacity: 1 }],
                    [2100, { ...shift(0, 0), opacity: 1 }, easeOut],
                    [2500, { ...shift(0, -9), opacity: 0 }, 'linear'],
                    [2501, { ...shift(0, 42), opacity: 0 }, 'linear'],
                    [2502, { ...shift(0, 42), opacity: 1 }],
                    [2960, { ...shift(0, 31), opacity: 1 }]
                ]
            ]
        ]
    }
}
const animateInvoices = sceneMotion(invoices)

export function InvoicesIllustration(props: IllustrationProps) {
    const id = useId()
    return (
        <SceneFrame {...props} id={id} motion={animateInvoices}>
            <defs>
                <clipPath id={`${id}p`}>
                    <rect x='-4' y='-70' width='42' height='70' />
                </clipPath>
            </defs>
            <g transform='translate(86 80)'>
                <Shade id={id} cx='4' cy='20' rx='46' ry='9' />
                <Box at={[-26, -17, 0]} size={[52, 34, 18]} />
                <Edge
                    points={[
                        [-26, -10, 18],
                        [26, -10, 18],
                        [26, -10, 0]
                    ]}
                />
                {[-4, 1, 6, 11].map((y) => (
                    <Edge
                        key={y}
                        points={[
                            [26, y, 6],
                            [26, y, 12]
                        ]}
                    />
                ))}
                <Edge
                    points={[
                        [-20, 17, 11],
                        [-4, 17, 11]
                    ]}
                />
                <Edge
                    points={[
                        [-20, 17, 7],
                        [-10, 17, 7]
                    ]}
                />
                <Face
                    className={back}
                    points={[
                        [-19, -5, 18],
                        [19, -5, 18],
                        [19, -1, 18],
                        [-19, -1, 18]
                    ]}
                />
                <circle {...soft} className={back} cx='1' cy='6.5' r='1.7' />
                <Part name='led' opacity={0}>
                    <circle className={hit} cx='1' cy='6.5' r='1.7' />
                </Part>
                <g transform={wall(-17, -3, 18)}>
                    <g clipPath={`url(#${id}p)`}>
                        <path {...ghost} d={receipt} />
                        <Part name='paper' transform={receiptIn}>
                            <path {...edge} fill={`url(#${id}s)`} d={receipt} />
                            <path {...soft} d='M6 -32H15' />
                            <path {...faint} d='M6 -26H28M6 -21H24M6 -16H27M6 -11.5H28' />
                            <path {...bold} d='M6 -6H12M22 -6H28' />
                        </Part>
                    </g>
                </g>
            </g>
        </SceneFrame>
    )
}

const cable = [
    [10, 22],
    [8, 60],
    [50, 80],
    [61, 44]
] as const
const cablePath = 'M10 22C8 60 50 80 61 44'
const cableSteps = 120

function cablePoint(t: number) {
    const weights = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3]
    return [0, 1].map((axis) =>
        cable.reduce((sum, point, index) => sum + point[axis] * weights[index], 0)
    )
}

function alongCable() {
    const points = Array.from({ length: cableSteps + 1 }, (_, step) =>
        cablePoint(step / cableSteps)
    )
    const lengths = [0]
    for (let step = 1; step <= cableSteps; step++) {
        const [[x0, y0], [x1, y1]] = [points[step - 1], points[step]]
        lengths.push(lengths[step - 1] + Math.hypot(x1 - x0, y1 - y0))
    }
    const total = lengths[cableSteps]
    return (progress: number) => {
        const found = lengths.findIndex((length) => length >= total * progress)
        const step = Math.max(found === -1 ? cableSteps : found, 1)
        const span = lengths[step] - lengths[step - 1]
        const part = Math.min((total * progress - lengths[step - 1]) / span, 1)
        return cablePoint((step - 1 + part) / cableSteps)
    }
}

function patch(start: number, seated: number, release: number, free: number): SceneTrack[] {
    const along = alongCable()
    const [seatX, seatY] = cable[3]
    function plugAt(progress: number) {
        const [x, y] = along(progress)
        return shift(x - seatX, y - seatY)
    }
    function cableAt(progress: number): Keyframe {
        return { strokeDashoffset: 1 - progress }
    }
    return [
        [
            'plug',
            [...sampled(0, 1, start, seated, plugAt), ...sampled(1, 0, release, free, plugAt)]
        ],
        [
            'cable',
            [...sampled(0, 1, start, seated, cableAt), ...sampled(1, 0, release, free, cableAt)]
        ],
        [
            'plug',
            [
                [start, { opacity: 0 }, easeOut],
                [start + 160, { opacity: 1 }],
                [free - 160, { opacity: 1 }, 'ease'],
                [free, { opacity: 0 }]
            ]
        ]
    ]
}

function pulse(start: number, end: number): SceneTrack[] {
    return [
        [
            'pulse',
            [
                [start, { strokeDashoffset: 1.08 }],
                [end, { strokeDashoffset: 2.08 }]
            ]
        ],
        [
            'pulse',
            [
                [start, { opacity: 0 }, 'linear'],
                [start + 60, { opacity: 1 }],
                [end - 60, { opacity: 1 }, 'linear'],
                [end, { opacity: 0 }]
            ]
        ]
    ]
}

const integrations: Scene = {
    loop: {
        duration: 6200,
        tracks: () => [
            ...patch(500, 1500, 3900, 4700),
            flash('lamp', 1480, 3500),
            ...pulse(1900, 2800),
            flash('home', 2760, 3500)
        ]
    },
    response: {
        duration: 3400,
        tracks: () => [
            ...patch(0, 750, 2600, 3300),
            flash('lamp', 720, 2200),
            ...pulse(950, 1700),
            flash('home', 1660, 2200)
        ]
    }
}
const animateIntegrations = sceneMotion(integrations)

const jacks = [18, 40].flatMap((y) => [14, 31, 48, 65, 82].map((x) => ({ x, y })))

function Plug() {
    return (
        <>
            <path
                {...edge}
                className={raised}
                d='M2.12 2.12L-1.88 6.12A3 3 0 0 1 -6.12 1.88L-2.12 -2.12A3 3 0 0 1 2.12 2.12Z'
            />
            <circle {...edge} className={raised} cx='-4' cy='4' r='3' />
            <circle {...dot} cx='-4' cy='4' r='1' />
        </>
    )
}

export function IntegrationsIllustration(props: IllustrationProps) {
    const id = useId()
    const sheet = `url(#${id}s)`
    return (
        <SceneFrame {...props} id={id} motion={animateIntegrations}>
            <Shade id={id} cx='94' cy='106' rx='42' ry='6' />
            <g transform='matrix(.866 .5 0 1 44 8)'>
                <path {...edge} className={right} d='M96 0L101 -5V49L96 54Z' />
                <path {...edge} className={top} d='M0 0L5 -5H101L96 0Z' />
                <rect {...edge} fill={sheet} width='96' height='54' />
                {jacks.map(({ x, y }) => (
                    <g key={`${x}-${y}`}>
                        <circle {...faint} className={back} cx={x} cy={y - 9} r='1.5' />
                        <circle {...soft} fill={sheet} cx={x} cy={y} r='4' />
                        <circle {...dot} cx={x} cy={y} r='1.6' />
                    </g>
                ))}
                <circle {...ghost} cx='65' cy='40' r='6.5' />
                <path {...ghost} d={cablePath} />
                <g transform='translate(14 18)'>
                    <Plug />
                </g>
                <path
                    {...undrawn}
                    className='stroke-(--es-background)'
                    data-a='cable'
                    d={cablePath}
                    strokeWidth='3.4'
                />
                <path
                    {...undrawn}
                    data-a='cable'
                    d={cablePath}
                    strokeOpacity='0.62'
                    strokeWidth='1.4'
                />
                <path
                    data-a='pulse'
                    d={cablePath}
                    opacity='0'
                    pathLength={1}
                    strokeDasharray='0.08 2'
                    strokeDashoffset='1.08'
                    strokeWidth='2'
                />
                <Part name='home' opacity={0}>
                    <circle {...dot} cx='14' cy='9' r='1.5' fillOpacity='0.9' />
                </Part>
                <Part name='lamp' opacity={0}>
                    <circle className={hit} cx='65' cy='31' r='1.8' />
                </Part>
                <g transform='translate(65 40)'>
                    <Part name='plug' opacity={0}>
                        <Plug />
                    </Part>
                </g>
            </g>
        </SceneFrame>
    )
}

const hangers = [-32, 0, 32]

function lineDrop(u: number) {
    const t = (u + 56) / 112
    return round(20 * t * (1 - t))
}

function dip(start: number): SceneTrack[] {
    const frames = [
        [start, 1, easeOut],
        [start + 140, 1.45],
        [start + 420, 0.82],
        [start + 700, 1.12],
        [start + 980, 1]
    ] as const
    return [
        [
            'rope',
            frames.map(([time, scale, easing]) => [time, { transform: `scaleY(${scale})` }, easing])
        ],
        ...hangers.map((u, index): SceneTrack => [
            `dip${index}`,
            frames.map(([time, scale, easing]) => [
                time,
                shift(0, lineDrop(u) * (scale - 1)),
                easing
            ])
        ])
    ]
}

function sway(index: number, start: number, size: number): SceneTrack {
    return [
        `sway${index}`,
        [
            [start, turn(0)],
            [start + 420, turn(size)],
            [start + 900, turn(-size * 0.7)],
            [start + 1320, turn(size * 0.35)],
            [start + 1680, turn(0)]
        ]
    ]
}

const photos: Scene = {
    loop: {
        duration: 6600,
        tracks: () => [
            sway(0, 400, 4),
            sway(1, 540, 3.5),
            sway(2, 680, 5),
            [
                'ridge',
                [
                    [2800, { strokeDashoffset: 0, opacity: 1 }, 'ease'],
                    [3100, { strokeDashoffset: 0, opacity: 0 }, 'linear'],
                    [3101, { strokeDashoffset: 1, opacity: 0 }, 'linear'],
                    [3102, { strokeDashoffset: 1, opacity: 1 }],
                    [3300, { strokeDashoffset: 1, opacity: 1 }],
                    [4200, { strokeDashoffset: 0, opacity: 1 }]
                ]
            ],
            [
                'sun',
                [
                    [2800, { ...shift(0, 0), opacity: 1 }, 'ease'],
                    [3100, { ...shift(0, 0), opacity: 0 }, 'linear'],
                    [3101, { ...shift(0, 5), opacity: 0 }, 'linear'],
                    [3800, { ...shift(0, 5), opacity: 0 }, easeOut],
                    [4400, { ...shift(0, 0), opacity: 1 }]
                ]
            ],
            flash('glow', 4000, 4900)
        ]
    },
    response: {
        duration: 3200,
        tracks: () => [
            dim('slot', 180, 2700),
            [
                'added',
                [
                    [0, { ...shift(0, -22), opacity: 0 }, easeOut],
                    [140, { ...shift(0, -20), opacity: 1 }],
                    [420, { ...shift(0, 0), opacity: 1 }],
                    [2600, { ...shift(0, 0), opacity: 1 }, 'ease'],
                    [2900, { ...shift(0, 0), opacity: 0 }]
                ]
            ],
            ...dip(400),
            sway(0, 420, 3),
            sway(1, 520, -2.4),
            sway(2, 620, 2),
            [
                'ridgeNew',
                [
                    [0, { strokeDashoffset: 1 }],
                    [500, { strokeDashoffset: 1 }],
                    [1250, { strokeDashoffset: 0 }]
                ]
            ],
            [
                'sunNew',
                [
                    [0, { ...shift(0, 5), opacity: 0 }],
                    [900, { ...shift(0, 5), opacity: 0 }, easeOut],
                    [1450, { ...shift(0, 0), opacity: 1 }]
                ]
            ],
            flash('glowNew', 1050, 2200)
        ]
    }
}
const animatePhotos = sceneMotion(photos)

type PhotoCardProps = {
    sheet: string
    suffix?: string
}

function PhotoCard({ sheet, suffix = '' }: PhotoCardProps) {
    return (
        <>
            <rect {...edge} fill={sheet} x='-12' y='2' width='24' height='29' rx='1' />
            <rect {...faint} className={right} x='-10' y='4' width='20' height='18' />
            <Part name={`sun${suffix}`}>
                <circle {...edge} cx='0.5' cy='8.5' r='2' />
                <Part name={`glow${suffix}`} opacity={0}>
                    <circle className={hit} cx='0.5' cy='8.5' r='2.3' />
                </Part>
            </Part>
            <path
                {...edge}
                {...undrawn}
                strokeDashoffset='0'
                data-a={`ridge${suffix}`}
                d='M-10 18L-4 11L0 15L4 10L10 16'
            />
            <path {...faint} d='M-10 26.5H-2' />
        </>
    )
}

function PhotoSlot() {
    return (
        <>
            <rect {...ghost} x='-12' y='2' width='24' height='29' rx='1' />
            <rect {...ghost} x='-10' y='4' width='20' height='18' strokeOpacity='0.22' />
        </>
    )
}

export function PhotosIllustration(props: IllustrationProps) {
    const id = useId()
    const sheet = `url(#${id}s)`
    const contents = [
        <>
            <Part name='slot'>
                <PhotoSlot />
            </Part>
            <Part name='added' opacity={0}>
                <PhotoCard sheet={sheet} suffix='New' />
            </Part>
        </>,
        <PhotoCard key='card' sheet={sheet} />,
        <PhotoSlot key='slot' />
    ]
    return (
        <SceneFrame {...props} id={id} motion={animatePhotos}>
            <Shade id={id} cx='90' cy='94' rx='52' ry='8' />
            <ellipse {...soft} fill={sheet} cx='34' cy='50' rx='7' ry='3.5' />
            <ellipse {...soft} fill={sheet} cx='146' cy='106' rx='7' ry='3.5' />
            <g transform='matrix(1 .5 0 1 90 32)'>
                <rect {...edge} fill={sheet} x='-57' y='-5' width='2' height='51' />
                <rect {...edge} fill={sheet} x='55' y='-5' width='2' height='51' />
                <path {...edge} data-a='rope' d='M-56 0Q0 10 56 0' />
                {hangers.map((u, index) => (
                    <g key={u} transform={`translate(${u} ${lineDrop(u)})`}>
                        <Part name={`dip${index}`}>
                            <Part name={`sway${index}`}>
                                {contents[index]}
                                <rect
                                    {...edge}
                                    className={raised}
                                    x='-1.5'
                                    y='-3'
                                    width='3'
                                    height='7'
                                    rx='0.8'
                                />
                            </Part>
                        </Part>
                    </g>
                ))}
            </g>
        </SceneFrame>
    )
}

function hinge(angle: number) {
    const radians = (angle * Math.PI) / 180
    const [c, s] = [Math.cos(radians), Math.sin(radians)]
    return `scaleX(${(c - s).toFixed(4)}) skewY(${degrees(-s)})`
}

function flip(index: number, start: number, end: number): SceneTrack[] {
    const edgeOn = start + (end - start) * easedTime(0.25)
    return [
        [`page${index}`, sampled(0, 180, start, end, (angle) => ({ transform: hinge(angle) }), 18)],
        [
            `page${index}`,
            [
                [start - 1, { opacity: 0 }, 'linear'],
                [start, { opacity: 1 }],
                [end, { opacity: 1 }, 'linear'],
                [end + 1, { opacity: 0 }]
            ]
        ],
        [
            `recto${index}`,
            [
                [edgeOn, { opacity: 1 }, 'linear'],
                [edgeOn + 1, { opacity: 0 }]
            ]
        ],
        [
            `verso${index}`,
            [
                [edgeOn, { opacity: 0 }, 'linear'],
                [edgeOn + 1, { opacity: 1 }]
            ]
        ]
    ]
}

function ribbon(start: number, out: number): SceneTrack[] {
    return [
        [
            'ribbon',
            [
                [start, shift(0, -52)],
                [start + 600, shift(0, 0)],
                [out + 160, shift(0, 0)],
                [out + 700, shift(0, -52)]
            ]
        ],
        [
            'tail',
            [
                [start + 400, shift(0, -16), easeOut],
                [start + 900, shift(0, 0)],
                [out, shift(0, 0)],
                [out + 300, shift(0, -16)]
            ]
        ],
        flash('tailHit', start + 460, out - 500)
    ]
}

const bookmarks: Scene = {
    loop: {
        duration: 6800,
        tracks: () => [...flip(0, 500, 1500), ...flip(1, 1150, 2150), ...ribbon(2300, 4700)]
    },
    response: {
        duration: 3300,
        tracks: () => [...flip(0, 20, 820), ...ribbon(640, 2500)]
    }
}
const animateBookmarks = sceneMotion(bookmarks)

const rightLines = 'M10 -17H21M10 -9H29M10 -2H27M10 5H29M10 12H19'
const leftLines = 'M-29 -17H-8M-29 -10H-11M-29 -3H-8M-29 4H-9M-29 11H-17'
const reverseLines = 'M29 -17H8M29 -10H11M29 -3H8M29 4H9M29 11H17'
const ribbonTail = 'M2 0V14L4 11L6 14V0'

type RibbonGhostProps = {
    end: number
}

function RibbonGhost({ end }: RibbonGhostProps) {
    return (
        <>
            <path {...ghost} {...steady} d={`M2 -24V${end}`} />
            <path {...ghost} {...steady} d={`M6 -24V${end}`} />
        </>
    )
}

export function BookmarksIllustration(props: IllustrationProps) {
    const id = useId()
    return (
        <SceneFrame {...props} id={id} motion={animateBookmarks}>
            <defs>
                <clipPath id={`${id}r`}>
                    <rect x='0' y='-24' width='9' height='50.3' />
                </clipPath>
                <clipPath id={`${id}t`}>
                    <rect x='0' y='0' width='9' height='18' />
                </clipPath>
            </defs>
            <g transform='translate(90 68)'>
                <Shade id={id} cx='2' cy='32' rx='56' ry='10' />
                <Box at={[-36, -26, -1.5]} size={[72, 52, 1.5]} />
                <Box at={[-34, -24, 0]} size={[68, 48, 5]} />
                {[3.3, 1.7].map((z) => (
                    <Edge
                        key={z}
                        points={[
                            [-34, 24, z],
                            [34, 24, z],
                            [34, -24, z]
                        ]}
                    />
                ))}
                <Edge
                    {...edge}
                    points={[
                        [0, -24, 5],
                        [0, 24, 5],
                        [0, 24, 0]
                    ]}
                />
                <g transform={floor(0, 0, 5)}>
                    <path {...faint} {...steady} d={rightLines} />
                    <path {...faint} {...steady} d={leftLines} />
                    <RibbonGhost end={26} />
                </g>
                <g transform={wall(0, 26, 5)}>
                    <path {...ghost} d={ribbonTail} />
                </g>
                <g transform={floor(0, 0, 5)}>
                    <g clipPath={`url(#${id}r)`}>
                        <Part name='ribbon' transform={move(0, -52)}>
                            <path {...edge} {...steady} className={raised} d='M2 -24H6V26H2Z' />
                        </Part>
                    </g>
                </g>
                <g transform={wall(0, 26, 5)}>
                    <g clipPath={`url(#${id}t)`}>
                        <Part name='tail' transform={move(0, -16)}>
                            <path {...edge} className={raised} d={ribbonTail} />
                            <Part name='tailHit' opacity={0}>
                                <path className={hit} d={`${ribbonTail}Z`} />
                            </Part>
                        </Part>
                    </g>
                </g>
                <g transform={floor(0, 0, 5)}>
                    {[0, 1].map((index) => (
                        <Part key={index} name={`page${index}`} opacity={0}>
                            <path {...edge} {...steady} className={top} d='M0 -24H34V24H0Z' />
                            <Part name={`recto${index}`}>
                                <path {...faint} {...steady} d={rightLines} />
                                {index === 0 && <RibbonGhost end={24} />}
                            </Part>
                            <Part name={`verso${index}`} opacity={0}>
                                <path {...faint} {...steady} d={reverseLines} />
                            </Part>
                        </Part>
                    ))}
                </g>
            </g>
        </SceneFrame>
    )
}

const emptyReel = 0.46

function wound(
    part: string,
    from: number,
    to: number,
    [start, end, rewind, done]: readonly number[]
): SceneTrack {
    return [
        part,
        [
            [start, { transform: `scale(${from})` }],
            [end, { transform: `scale(${to})` }],
            [rewind, { transform: `scale(${to})` }],
            [done, { transform: `scale(${from})` }]
        ]
    ]
}

function spool(times: readonly number[]): SceneTrack[] {
    const [start, end, rewind, done] = times
    return [
        wound('woundLeft', 1, emptyReel, times),
        wound('woundRight', emptyReel, 1, times),
        [
            'reel',
            [
                [start, turn(0)],
                [end, turn(600)],
                [rewind, turn(600)],
                [done, turn(0)]
            ]
        ]
    ]
}

const backups: Scene = {
    loop: {
        duration: 7000,
        tracks: () => [flash('led', 500, 2500), ...spool([600, 2700, 4000, 5000])]
    },
    response: {
        duration: 3400,
        tracks: () => [flash('led', 0, 1500), ...spool([60, 1500, 2400, 3300])]
    }
}
const animateBackups = sceneMotion(backups)

type DiscProps = PathProps & {
    r: number
}

function Disc({ r, ...props }: DiscProps) {
    return (
        <path
            {...steady}
            {...props}
            d={`M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`}
        />
    )
}

type ReelProps = {
    x: number
    ring: PathProps
}

function Reel({ x, ring }: ReelProps) {
    return (
        <>
            <g transform={floor(x, -5, 12)}>
                <Part name='reel'>
                    <Disc {...ring} r={16.5} />
                    {[0, 120, 240].map((angle) => (
                        <path
                            {...soft}
                            {...steady}
                            key={angle}
                            d='M-1.5 -5V-16.4M1.5 -5V-16.4'
                            transform={`rotate(${angle})`}
                        />
                    ))}
                    <Disc {...edge} className={top} r={5} />
                    <path
                        {...soft}
                        {...steady}
                        d='M0 -5V-2.5M4.33 2.5L2.16 1.25M-4.33 2.5L-2.16 1.25'
                    />
                </Part>
            </g>
            <g transform={`translate(${at(x, -5, 12)})`}>
                <ellipse {...edge} className={back} rx='2' ry='1' />
            </g>
        </>
    )
}

function Tape() {
    return [0, 1, 2, 3].map((layer) => (
        <ellipse
            {...(layer === 3 ? edge : faint)}
            className={raised}
            cy={-layer}
            key={layer}
            rx='21.21'
            ry='10.61'
        />
    ))
}

export function BackupsIllustration(props: IllustrationProps) {
    const id = useId()
    return (
        <SceneFrame {...props} id={id} motion={animateBackups}>
            <g transform='translate(90 60)'>
                <Shade id={id} cx='2' cy='34' rx='62' ry='11' />
                <Box at={[-50, -23, 0]} size={[100, 46, 8]} />
                <Edge
                    points={[
                        [-44, 23, 4],
                        [-18, 23, 4]
                    ]}
                />
                {[-10, 0, 10].map((y) => (
                    <Edge
                        key={y}
                        points={[
                            [50, y, 2.5],
                            [50, y, 5.5]
                        ]}
                    />
                ))}
                <circle {...soft} className={back} cx='17' cy='27.5' r='1.7' />
                <Part name='led' opacity={0}>
                    <circle className={hit} cx='17' cy='27.5' r='1.7' />
                </Part>
                <Box at={[-8, 5, 8]} size={[16, 8, 5]} />
                {[-36, 36].map((x) => (
                    <g key={x} transform={`translate(${at(x, 14.5, 8)})`}>
                        <path {...edge} className={left} d='M-3 -5V0A3 1.5 0 0 0 3 0V-5' />
                        <ellipse {...edge} className={top} cy='-5' rx='3' ry='1.5' />
                    </g>
                ))}
                <Edge
                    {...edge}
                    points={[
                        [-31, -5, 11],
                        [-38.5, 13, 11],
                        [-36, 17, 11],
                        [36, 17, 11],
                        [38.5, 13, 11],
                        [31, -5, 11]
                    ]}
                />
                <g transform={`translate(${at(-24, -5, 8)})`}>
                    <Part name='woundLeft'>
                        <Tape />
                    </Part>
                </g>
                <g transform={floor(24, -5, 8)}>
                    <Disc {...ghost} r={15} />
                </g>
                <g transform={`translate(${at(24, -5, 8)})`}>
                    <Part name='woundRight' transform={`scale(${emptyReel})`}>
                        <Tape />
                    </Part>
                </g>
                <Reel ring={soft} x={-24} />
                <Reel ring={ghost} x={24} />
            </g>
        </SceneFrame>
    )
}

const folds = [
    [-45, 0],
    [-15, 7],
    [15, 0],
    [45, 7]
] as const

function ground(x: number) {
    const index = Math.max(
        folds.findIndex(([end]) => x <= end),
        1
    )
    const [[x0, z0], [x1, z1]] = [folds[index - 1], folds[index]]
    return z0 + ((z1 - z0) * (x - x0)) / (x1 - x0)
}

function road(...points: readonly (readonly [x: number, y: number])[]) {
    return run(...points.map(([x, y]) => [x, y, ground(x)] as const))
}

function dropPin(lift: number, high: number, land: number, out: number, end: number): SceneTrack[] {
    return [
        [
            'pin',
            [
                [lift, shift(0, -14)],
                [high, shift(0, -20)],
                [land, shift(0, 0)],
                [out, shift(0, 0)],
                [end, shift(0, -14)]
            ]
        ],
        [
            'wobble',
            [
                [land, turn(0), easeOut],
                [land + 110, turn(7)],
                [land + 280, turn(-4.5)],
                [land + 450, turn(2)],
                [land + 620, turn(0)]
            ]
        ],
        [
            'guide',
            [
                [high, { opacity: 1 }, 'ease'],
                [land, { opacity: 0 }],
                [end - 100, { opacity: 0 }, 'ease'],
                [end + 200, { opacity: 1 }]
            ]
        ],
        [
            'pinShade',
            [
                [lift, { transform: 'scale(1)', opacity: 0.55 }],
                [high, { transform: 'scale(1.15)', opacity: 0.4 }],
                [land, { transform: 'scale(0.5)', opacity: 1 }],
                [out, { transform: 'scale(0.5)', opacity: 1 }],
                [end, { transform: 'scale(1)', opacity: 0.55 }]
            ]
        ],
        ...[0, 1].map((index): SceneTrack => [
            `ping${index}`,
            [
                [land - 1 + index * 180, { transform: 'scale(0.4)', opacity: 0 }, 'linear'],
                [land + index * 180, { transform: 'scale(0.4)', opacity: 0.8 }, easeOut],
                [land + 900 + index * 180, { transform: 'scale(2)', opacity: 0 }]
            ]
        ]),
        drawn('route', land + 120, land + 850, out),
        flash('pinHit', land - 60, land + 1100)
    ]
}

const places: Scene = {
    loop: { duration: 6000, tracks: () => dropPin(600, 1000, 1420, 3600, 4400) },
    response: { duration: 3200, tracks: () => dropPin(0, 200, 520, 2200, 2900) }
}
const animatePlaces = sceneMotion(places)

const blocks = [
    road([-27, 13], [-18, 13], [-18, 21], [-27, 21]),
    road([33, -12], [42, -13], [42, 5], [33, 5]),
    road([-42, -5], [-33, -6], [-33, 5], [-42, 5]),
    road([10, 13], [14, 13], [14, 21], [10, 21])
]
const roads = [
    road([-45, 9], [-15, 9], [15, 9], [45, 9]),
    road([-45, -9], [-15, -12], [15, -15], [45, -18]),
    road([-30, -24], [-30, 24]),
    road([30, -24], [30, 24]),
    road([6, -14.1], [6, 24])
].join('')
const route = road([-30, 24], [-30, 9], [-15, 9], [0, 9], [0, 0])

export function PlacesIllustration(props: IllustrationProps) {
    const id = useId()
    return (
        <SceneFrame {...props} id={id} motion={animatePlaces}>
            <g transform='translate(90 70)'>
                <Shade id={id} cx='6' cy='32' rx='54' ry='9' />
                {folds.slice(1).map(([x1, z1], index) => {
                    const [x0, z0] = folds[index]
                    return (
                        <Face
                            className={index % 2 ? top : left}
                            key={x1}
                            points={[
                                [x0, -24, z0],
                                [x1, -24, z1],
                                [x1, 24, z1],
                                [x0, 24, z0]
                            ]}
                        />
                    )
                })}
                {blocks.map((block) => (
                    <path {...tint} d={`${block}Z`} key={block} />
                ))}
                <path d={roads} strokeOpacity='0.28' />
                <path {...bold} {...undrawn} data-a='route' d={route} strokeWidth='1.2' />
                <g transform='matrix(1 .7333 -1 .5 0 -3.5)'>
                    <Disc {...ghost} r={6} />
                    <Part name='pinShade' opacity={0.55}>
                        <circle {...tint} fillOpacity='0.2' r='3.6' />
                    </Part>
                    {[0, 1].map((index) => (
                        <Part key={index} name={`ping${index}`} opacity={0}>
                            <Disc {...edge} r={6} />
                        </Part>
                    ))}
                </g>
                <g transform='translate(0 -3.5)'>
                    <Part name='guide'>
                        <path {...ghost} d='M0 -2V-14' />
                    </Part>
                    <Part name='pin' transform={move(0, -14)}>
                        <Part name='wobble'>
                            <path {...bold} d='M0 0V-16' />
                            <circle {...edge} fill={`url(#${id}s)`} cy='-21' r='5.5' />
                            <Part name='pinHit' opacity={0}>
                                <circle className={hit} cy='-21' r='5.5' />
                            </Part>
                            <path {...soft} d='M-3 -22.5A3.4 3.4 0 0 1 -0.5 -24.4' />
                        </Part>
                    </Part>
                </g>
            </g>
        </SceneFrame>
    )
}

function fillCart(
    start: number,
    drop: number,
    land: number,
    out: number,
    rollBack: number,
    home: number
): SceneTrack[] {
    return [
        [
            'item',
            [
                [start, { ...shift(0, -26), opacity: 0 }, 'ease'],
                [start + 200, { ...shift(0, -26), opacity: 1 }],
                [drop, { ...shift(0, -26), opacity: 1 }],
                [land, { ...shift(0, 0), opacity: 1 }],
                [out, { ...shift(0, 0), opacity: 1 }, 'ease'],
                [out + 280, { ...shift(0, 0), opacity: 0 }, 'linear'],
                [out + 281, { ...shift(0, -26), opacity: 0 }]
            ]
        ],
        [
            'ghost',
            [
                [start, { opacity: 1 }, 'ease'],
                [land, { opacity: 0.35 }],
                [out, { opacity: 0.35 }, 'ease'],
                [home, { opacity: 1 }]
            ]
        ],
        [
            'cart',
            [
                [land - 40, shift(0, 0), easeOut],
                [land + 1000, shift(12, 6)],
                [rollBack, shift(12, 6)],
                [home, shift(0, 0)]
            ]
        ],
        [
            'wheel',
            [
                [land - 40, turn(0), easeOut],
                [land + 1000, turn(172)],
                [rollBack, turn(172)],
                [home, turn(0)]
            ]
        ],
        flash('label', land - 60, land + 1100)
    ]
}

const cart: Scene = {
    loop: { duration: 6400, tracks: () => fillCart(500, 900, 1320, 3500, 3700, 4600) },
    response: { duration: 3200, tracks: () => fillCart(0, 220, 580, 2200, 2300, 3100) }
}
const animateCart = sceneMotion(cart)

type Corner = 'farLeft' | 'farRight' | 'nearRight' | 'nearLeft'

type CartSideProps = {
    className: string
    from: Corner
    to: Corner
    columns: number
}

const basket: Record<Corner, { base: Point; rim: Point }> = {
    farLeft: { base: [-16, -11, 20], rim: [-22, -14, 40] },
    farRight: { base: [20, -11, 20], rim: [24, -14, 40] },
    nearRight: { base: [20, 11, 20], rim: [24, 14, 40] },
    nearLeft: { base: [-16, 11, 20], rim: [-22, 14, 40] }
}

function between([ax, ay, az = 0]: Point, [bx, by, bz = 0]: Point, t: number): Point {
    return [ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t]
}

function lattice(a: Point, b: Point, c: Point, d: Point, columns: number, rows: number) {
    let path = ''
    for (let i = 1; i < columns; i++)
        path += run(between(a, b, i / columns), between(d, c, i / columns))
    for (let i = 1; i < rows; i++) path += run(between(a, d, i / rows), between(b, c, i / rows))
    return path
}

function CartSide({ className, from, to, columns }: CartSideProps) {
    const [p, q] = [basket[from], basket[to]]
    return (
        <>
            <Face className={className} points={[p.base, q.base, q.rim, p.rim]} />
            <path {...faint} d={lattice(p.base, q.base, q.rim, p.rim, columns, 3)} />
        </>
    )
}

type WheelProps = {
    x: number
    y: number
    sheet: string
}

function Wheel({ x, y, sheet }: WheelProps) {
    return (
        <g transform={wall(x, y, 4)}>
            <Part name='wheel'>
                <circle {...edge} fill={sheet} r='4' />
                <path {...soft} d='M-2.6 0H2.6M0 -2.6V2.6' />
                <circle {...dot} r='1' />
            </Part>
        </g>
    )
}

const parcelTape: readonly Point[] = [
    [-8, -2, 45],
    [10, -2, 45],
    [10, 1, 45],
    [-8, 1, 45]
]

export function CartIllustration(props: IllustrationProps) {
    const id = useId()
    const sheet = `url(#${id}s)`
    return (
        <SceneFrame {...props} id={id} motion={animateCart}>
            <g transform='translate(88 90)'>
                <Part name='cart'>
                    <Shade id={id} cx='2' cy='4' rx='40' ry='11' />
                    <Wheel sheet={sheet} x={-13} y={-11} />
                    <Wheel sheet={sheet} x={17} y={-11} />
                    <Edge
                        {...edge}
                        points={[
                            [-16, -11, 8],
                            [-16, -11, 20]
                        ]}
                    />
                    <Face
                        {...soft}
                        fill={sheet}
                        points={[
                            [-18, -11, 8],
                            [21, -11, 8],
                            [21, 11, 8],
                            [-18, 11, 8]
                        ]}
                    />
                    <path
                        {...edge}
                        d={[
                            run([18, -11, 8], [20, -11, 20]),
                            run([-16, 11, 8], [-16, 11, 20]),
                            run([18, 11, 8], [20, 11, 20]),
                            run([-22, -14, 40], [-31, -14, 47]),
                            run([-22, 14, 40], [-31, 14, 47])
                        ].join('')}
                    />
                    <path
                        d={run([-31, -15, 47], [-31, 15, 47])}
                        strokeOpacity='0.5'
                        strokeWidth='2.6'
                    />
                    <Face
                        {...faint}
                        className={right}
                        points={[
                            basket.farLeft.base,
                            basket.farRight.base,
                            basket.nearRight.base,
                            basket.nearLeft.base
                        ]}
                    />
                    <CartSide className={right} columns={4} from='nearLeft' to='farLeft' />
                    <CartSide className={left} columns={7} from='farLeft' to='farRight' />
                    <Part name='item' opacity={0} transform={move(0, -26)}>
                        <Box at={[-8, -7, 21]} size={[18, 14, 24]} />
                        <Face {...faint} points={parcelTape} />
                        <Part name='label' opacity={0}>
                            <Face className={hit} points={parcelTape} />
                        </Part>
                    </Part>
                    <CartSide className={left} columns={7} from='nearLeft' to='nearRight' />
                    <CartSide className={right} columns={4} from='farRight' to='nearRight' />
                    <Wheel sheet={sheet} x={-13} y={11} />
                    <Wheel sheet={sheet} x={17} y={11} />
                </Part>
                <Part name='ghost'>
                    <Face
                        {...ghost}
                        points={[
                            [-8, -7, 71],
                            [10, -7, 71],
                            [10, 7, 71],
                            [-8, 7, 71]
                        ]}
                    />
                    <Edge
                        {...ghost}
                        points={[
                            [-8, 7, 71],
                            [-8, 7, 47],
                            [10, 7, 47],
                            [10, -7, 47],
                            [10, -7, 71]
                        ]}
                    />
                    <Edge
                        {...ghost}
                        points={[
                            [10, 7, 71],
                            [10, 7, 47]
                        ]}
                    />
                </Part>
            </g>
        </SceneFrame>
    )
}

const signRest = -62

function signPose(angle: number) {
    const radians = (angle * Math.PI) / 180
    const [c, s] = [Math.cos(radians), Math.sin(radians)]
    return `scaleX(${(c - s).toFixed(4)}) skewY(${degrees((c + s) / 2)})`
}

function swing(
    steps: readonly (readonly [from: number, to: number, start: number, end: number])[]
): SceneTrack {
    return [
        'sign',
        steps.flatMap(([from, to, start, end]) =>
            sampled(from, to, start, end, (angle) => ({ transform: signPose(angle) }), 10)
        )
    ]
}

const domains: Scene = {
    loop: {
        duration: 6400,
        tracks: () => [
            swing([
                [signRest, -76, 500, 1000],
                [-76, 7, 1000, 1800],
                [7, 0, 1800, 2150],
                [0, signRest, 4100, 5000]
            ]),
            [
                'name',
                [
                    [1300, { opacity: 0.5 }],
                    [1900, { opacity: 1 }],
                    [4100, { opacity: 1 }],
                    [4700, { opacity: 0.5 }]
                ]
            ],
            drawn('line', 2000, 2500, 4000),
            flash('lamp', 2440, 3500)
        ]
    },
    response: {
        duration: 3200,
        tracks: () => [
            swing([
                [signRest, 9, 0, 650],
                [9, 0, 650, 950],
                [0, signRest, 2300, 3050]
            ]),
            [
                'name',
                [
                    [0, { opacity: 0.5 }],
                    [600, { opacity: 1 }],
                    [2300, { opacity: 1 }],
                    [2900, { opacity: 0.5 }]
                ]
            ],
            drawn('line', 700, 1150, 2200),
            flash('lamp', 1100, 2000)
        ]
    }
}
const animateDomains = sceneMotion(domains)

const serverWindow: readonly Point[] = [
    [33, 9, 17],
    [38, 9, 17],
    [38, 9, 12.5],
    [33, 9, 12.5]
]
const signpostLine = run([4, 0], [30, 0])
const serverVents = [
    run([33, 9, 8.5], [45, 9, 8.5]),
    run([33, 9, 5], [45, 9, 5]),
    run([48, 5, 15], [48, -5, 15]),
    run([48, 5, 11], [48, -5, 11]),
    run([48, 5, 7], [48, -5, 7])
].join('')

export function DomainsIllustration(props: IllustrationProps) {
    const id = useId()
    const sheet = `url(#${id}s)`
    return (
        <SceneFrame {...props} id={id} motion={animateDomains}>
            <g transform='translate(73 68)'>
                <Shade id={id} cx='19' cy='30' rx='50' ry='11' />
                <Box at={[-18, -17, -3]} size={[70, 34, 3]} />
                <path {...ghost} d={signpostLine} />
                <path {...bold} {...undrawn} data-a='line' d={signpostLine} />
                <Box at={[30, -9, 0]} size={[18, 18, 20]} />
                <Edge
                    {...soft}
                    points={[
                        [41, 9, 15],
                        [45, 9, 15]
                    ]}
                />
                <path {...faint} d={serverVents} />
                <Face {...soft} className={back} points={serverWindow} />
                <Part name='lamp' opacity={0}>
                    <Face className={hit} points={serverWindow} />
                </Part>
                <g transform='matrix(-1 .5 0 1 0 -25)'>
                    <path {...ghost} d='M2 -5H19L24 0L19 5H2' />
                </g>
                <ellipse {...soft} className={back} rx='4.5' ry='2.25' />
                <path {...edge} fill={sheet} d='M-1.5 -56V0A1.5 .75 0 0 0 1.5 0V-56Z' />
                <circle {...edge} className={raised} cy='-58' r='2.4' />
                <g transform='translate(0 -44)'>
                    <Part name='sign' transform={signPose(signRest)}>
                        <path {...edge} fill={sheet} d='M-10 -6.5H27L34 0L27 6.5H-10Z' />
                        <path {...faint} d='M-7.5 -6.5V6.5' />
                        <Part name='name' opacity={0.5}>
                            <text
                                className='font-mono text-[5.6px] font-medium'
                                fill='currentColor'
                                stroke='none'
                                x='-4.5'
                                y='2'
                            >
                                noord.app
                            </text>
                        </Part>
                    </Part>
                </g>
            </g>
        </SceneFrame>
    )
}

const waveform = [7, 15, 24, 13, 20, 10, 5]
const transcript = [
    [8, 30],
    [16.5, 25],
    [25, 29],
    [33.5, 19]
] as const

function speak(
    start: number,
    spacing: number,
    write: number,
    pace: number,
    out: number
): SceneTrack[] {
    return [
        flash('rec', start, out - 900),
        ...waveform.flatMap((_, index): SceneTrack[] => {
            const from = start + 60 + index * spacing
            return [
                [
                    `bar${index}`,
                    [1, 0.35, 1.35, 0.55, 1.2, 1].map((scale, step) => [
                        from + step * 230,
                        { transform: `scaleY(${scale})` }
                    ])
                ],
                [
                    `tone${index}`,
                    [
                        [from, { opacity: 0.5 }, 'ease'],
                        [from + 200, { opacity: 1 }],
                        [from + 1000, { opacity: 1 }, 'ease'],
                        [from + 1400, { opacity: 0.5 }]
                    ]
                ]
            ]
        }),
        ...transcript.flatMap((_, index): SceneTrack[] => {
            const from = write + index * pace
            return [
                drawn(`line${index}`, from, from + 420, out),
                [
                    `voice${index}`,
                    [
                        [from - 100, { opacity: 0 }, easeOut],
                        [from + 60, { opacity: 1 }],
                        [out, { opacity: 1 }, 'ease'],
                        [out + 300, { opacity: 0 }]
                    ]
                ]
            ]
        })
    ]
}

const recordings: Scene = {
    loop: { duration: 6800, tracks: () => speak(500, 80, 1500, 360, 4800) },
    response: { duration: 3400, tracks: () => speak(0, 50, 500, 220, 2700) }
}
const animateRecordings = sceneMotion(recordings)

export function RecordingsIllustration(props: IllustrationProps) {
    const id = useId()
    const sheet = `url(#${id}s)`
    return (
        <SceneFrame {...props} id={id} motion={animateRecordings}>
            <g transform='translate(48 60)'>
                <Shade id={id} cx='0' cy='5' rx='18' ry='6' />
                <Shade id={id} cx='80' cy='46' rx='24' ry='5' />
                <path {...edge} className={left} d='M-13 -3V0A13 6.5 0 0 0 13 0V-3' />
                <ellipse {...edge} className={top} cy='-3' rx='13' ry='6.5' />
                <ellipse {...faint} cy='-3' rx='8' ry='4' />
                <path {...edge} fill={sheet} d='M-1.2 -20V-3A1.2 .6 0 0 0 1.2 -3V-20Z' />
                <path {...edge} fill={sheet} d='M-8 -42A8 8 0 0 1 8 -42V-26A8 8 0 0 1 -8 -26Z' />
                <path
                    {...faint}
                    d='M-8 -41A8 4 0 0 0 8 -41M-7.75 -44A7.75 3.8 0 0 0 7.75 -44M-6.6 -46.5A6.6 3 0 0 0 6.6 -46.5M-8 -38A8 4 0 0 0 8 -38M0 -50V-31M-4 -48.9V-31.5M4 -48.9V-31.5'
                />
                <path
                    {...edge}
                    className={raised}
                    d='M-8 -35A8 4 0 0 0 8 -35V-31.5A8 4 0 0 1 -8 -31.5Z'
                />
                <circle {...soft} className={back} cy='-23' r='1.7' />
                <Part name='rec' opacity={0}>
                    <circle className={hit} cy='-23' r='1.7' />
                </Part>
                {waveform.map((height, index) => (
                    <g key={height} transform={`translate(${at(19 + index * 5.5, 0, 22)})`}>
                        <Part name={`tone${index}`} opacity={0.5}>
                            <path
                                data-a={`bar${index}`}
                                d={`M0 ${-height / 2}V${height / 2}`}
                                strokeOpacity='0.9'
                                strokeWidth='1'
                            />
                        </Part>
                    </g>
                ))}
                <g transform='matrix(1 .5 0 1 62 -17)'>
                    <rect {...edge} fill={sheet} width='36' height='43' rx='1.5' />
                    {transcript.map(([y, end], index) => (
                        <g key={y}>
                            <path {...ghost} d={`M11 ${y}H${end}`} />
                            <circle {...faint} cx='6' cy={y} r='1.7' />
                            <Part name={`voice${index}`} opacity={0}>
                                <circle {...dot} cx='6' cy={y} r='1.7' />
                            </Part>
                            <path
                                {...bold}
                                {...undrawn}
                                data-a={`line${index}`}
                                d={`M11 ${y}H${end}`}
                            />
                        </g>
                    ))}
                </g>
            </g>
        </SceneFrame>
    )
}

export const scenes = {
    members,
    invoices,
    integrations,
    photos,
    bookmarks,
    backups,
    places,
    cart,
    domains,
    recordings
}
