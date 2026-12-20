import { penKeyframes, writingEnd, writingPath } from './handwriting'
import { barrel, circleXZ, face, footprint, line, project, type Vec } from './iso'
import { Box, Disc, Shadow } from './solids'

const PAGE = 14

function rect(x: number, y: number, w: number, d: number, z: number) {
    return face([
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z]
    ])
}

function row(x: number, to: number, y: number, z: number) {
    return line([
        [x, y, z],
        [to, y, z]
    ])
}

function Pencil() {
    return (
        <g transform={`translate(${writingEnd[0]} ${writingEnd[1]}) rotate(32)`}>
            <path className='ob-wood' d='M-5-17L0 0L5-17Z' />
            <path className='ob-right' d='M0-14Q2.5-19 5-15V-80H0Z' />
            <path className='ob-top' d='M-5-15Q-2.5-19 0-14V-80H-5Z' />
            <path className='ob-fine' d='M-2.6-20V-78M2.6-20V-78' />
            <path className='ob-bold ob-thin' d='M-2.6-62V-72' />
            <path className='ob-metal' d='M-5.4-80h10.8v-9h-10.8Z' />
            <path className='ob-line' d='M-5.4-82.6h10.8M-5.4-85h10.8M-5.4-87.2h10.8' />
            <path className='ob-hot-fill' d='M-5-89h10v-6a5 4 0 0 0-10 0Z' />
            <path className='ob-accent-fill' d='M-1.8-6L0 0L1.8-6Z' />
        </g>
    )
}

const tasks = [
    { y: -14, to: 30, done: true },
    { y: -5, to: 14, done: true },
    { y: 4, to: 36, done: false }
]

export function SkriuwScene() {
    return (
        <g transform='translate(-8 14)'>
            <style>{penKeyframes}</style>
            <Shadow cy={34} rx={100} />
            <Box at={[-62, -46, 0]} size={[124, 92, 3]} />
            <path
                className='ob-fine'
                d={line([
                    [-59, 46, 1.5],
                    [59, 46, 1.5]
                ])}
            />
            <Box at={[-58, -42, 3]} size={[116, 84, PAGE - 3]} />
            {[4.6, 6.2, 7.8, 9.4, 11, 12.6].map((z) => (
                <path
                    className='ob-hair'
                    d={line([
                        [-58, 42, z],
                        [58, 42, z],
                        [58, -42, z]
                    ])}
                    key={z}
                />
            ))}
            {[-34, -18, -2].map((y, index) => (
                <Box
                    at={[58, y, 9 - index * 2.4]}
                    className={index === 1 ? 'ob-hot' : 'ob-bright'}
                    key={y}
                    size={[7, 12, 1]}
                />
            ))}
            <path className='ob-hair' d={rect(-46, -38, 100, 76, PAGE)} />
            {Array.from({ length: 11 }, (_, index) => {
                const [x, y] = project([-58, -38 + index * 7.4, PAGE])
                return (
                    <g key={index}>
                        <ellipse
                            className='ob-hole-dark'
                            cx={x + 6.4}
                            cy={y + 2.6}
                            rx='1.7'
                            ry='1.1'
                        />
                        <path
                            className='ob-ring'
                            d={`M${x + 6} ${y + 2.4}c-.6-9.4-11.6-10.6-11.6-1.4c0 4 1.8 6.4 4.2 7.6`}
                        />
                        <path
                            className='ob-ring-dark'
                            d={`M${x + 4.4} ${y + 1.8}c-1-7-8.8-7.6-8.8-.6`}
                        />
                    </g>
                )
            })}
            <path className='ob-bold' d={row(-40, 8, -31, PAGE)} />
            <path className='ob-text ob-thin' d={row(-40, -16, -23, PAGE)} />
            <path className='ob-fine' d={`${row(36, 50, -33, PAGE)}${row(36, 46, -28, PAGE)}`} />
            {tasks.map(({ y, to, done }) => (
                <g key={y}>
                    <path
                        className={done ? 'ob-line' : 'ob-fine'}
                        d={rect(-40, y - 2.6, 5.2, 5.2, PAGE)}
                    />
                    {done ? (
                        <path
                            className='ob-accent ob-thin'
                            d={line([
                                [-39, y, PAGE],
                                [-37.4, y + 1.8, PAGE],
                                [-33.4, y - 3.4, PAGE]
                            ])}
                        />
                    ) : null}
                    <path
                        className={done ? 'ob-fine ob-mid' : 'ob-text'}
                        d={row(-29, to, y, PAGE)}
                    />
                </g>
            ))}
            <path
                className='ob-paper'
                d={face([
                    [58, 30, PAGE],
                    [46, 42, PAGE],
                    [47, 31, PAGE + 4]
                ])}
            />
            <path className='ob-accent ob-write' d={writingPath} pathLength='1' />
            <Box at={[-58, 58, 0]} className='ob-bright' size={[20, 11, 6]} />
            <path
                className='ob-hot-fill'
                d={face([
                    [-58, 69, 0],
                    [-50, 69, 0],
                    [-50, 69, 6],
                    [-58, 69, 6]
                ])}
            />
            <path className='ob-hot-fill' d={rect(-58, 58, 8, 11, 6)} />
            <path className='ob-fine' d='M-64 22l2 .8M-57 27l1.4-.8M-70 19l1.6-.4' />
            <g className='ob-pen'>
                <Pencil />
            </g>
        </g>
    )
}

const RADIUS = 50
const RX = RADIUS * 1.2247
const RY = RADIUS * 0.7071

function rim(angle: number, z: number): readonly [number, number] {
    return [
        Math.round(Math.sin(angle) * RX * 100) / 100,
        Math.round((Math.cos(angle) * RY - z) * 100) / 100
    ]
}

function arc(z: number, from = -1.5, to = 1.5) {
    const start = rim(from, z)
    const end = rim(to, z)
    return `M${start.join(' ')}A${RX} ${RY} 0 0 0 ${end.join(' ')}`
}

function Drum({ z, index }: { z: number; index: number }) {
    const vents = Array.from({ length: 13 }, (_, vent) => 0.02 + vent * 0.082)
    return (
        <g>
            <Disc at={[0, 0, z]} height={20} radius={RADIUS} />
            <path className='ob-fine' d={`${arc(z + 17.4)}${arc(z + 2.4)}`} />
            {vents.map((angle) => {
                const [x, y] = rim(angle, z + 6)
                return <path className='ob-vent' d={`M${x} ${y}v-8`} key={angle} />
            })}
            <path
                className='ob-dark'
                d={`M${rim(-0.98, z + 14).join(' ')}L${rim(-0.58, z + 14).join(' ')}L${rim(-0.58, z + 5.6).join(' ')}L${rim(-0.98, z + 5.6).join(' ')}Z`}
            />
            {[-0.89, -0.78, -0.67].map((angle, light) => {
                const [x, y] = rim(angle, z + 9.8)
                return (
                    <circle
                        className={
                            light === 0 ? 'ob-led' : light === 1 ? 'ob-led ob-blink' : 'ob-hole'
                        }
                        cx={x}
                        cy={y}
                        key={angle}
                        r='1.5'
                        style={{ animationDelay: `${index * -0.7}s` }}
                    />
                )
            })}
            <path
                className='ob-line ob-thin'
                d={`M${rim(-0.42, z + 11.6).join(' ')}L${rim(-0.2, z + 11.6).join(' ')}`}
            />
            <path
                className='ob-fine'
                d={`M${rim(-0.42, z + 8).join(' ')}L${rim(-0.28, z + 8).join(' ')}`}
            />
            {[-1.28, 1.28].map((angle) => {
                const [x, y] = rim(angle, z + 9.8)
                return <circle className='ob-hole' cx={x} cy={y} key={angle} r='1.1' />
            })}
        </g>
    )
}

const SLAB = 49
const rows = [-18, -10, -2, 6, 14, 22]

function TableSlab() {
    return (
        <g className='ob-slab'>
            <Box at={[0, -30, SLAB - 4]} size={[98, 60, 4]} />
            <path className='ob-head' d={rect(0, -30, 98, 12, SLAB)} />
            <path className='ob-accent-soft' d={rect(0, -2, 98, 8, SLAB)} />
            {rows.map((y) => (
                <path className='ob-hair' d={row(0, 98, y, SLAB)} key={y} />
            ))}
            {[52, 76].map((x) => (
                <path
                    className='ob-hair'
                    d={line([
                        [x, -30, SLAB],
                        [x, 30, SLAB]
                    ])}
                    key={x}
                />
            ))}
            {[55, 79].map((x, column) => (
                <g key={x}>
                    <path className='ob-line' d={row(x + 4, x + 14 - column * 3, -24, SLAB)} />
                    <path className='ob-led' d={rect(x - 0.6, -25.2, 2.4, 2.4, SLAB)} />
                </g>
            ))}
            {[-14, -6, 2, 10, 18, 26].flatMap((y, index) =>
                [56, 80].map((x, column) => (
                    <path
                        className={index === 2 ? 'ob-accent ob-thin' : 'ob-text ob-thin'}
                        d={row(x, x + 7 + ((index * 5 + column * 3) % 8), y, SLAB)}
                        key={`${x}-${y}`}
                    />
                ))
            )}
            <path className='ob-accent-fill' d='M75-4l1.8 11 2.6-3.4 4.2-.6Z' />
        </g>
    )
}

export function DoraScene() {
    return (
        <g transform='translate(-20 22)'>
            <Shadow cy={18} rx={92} />
            <path className='ob-cable' d='M-52 18C-80 34-96 26-84 12S-62-2-78-14' />
            <path className='ob-metal' d='M-82-14l6-3.4 4 2.4-6 3.4Z' />
            <path className='ob-line' d='M-78-18l-3-5.4M-74.6-19.6l-3-5.4' />
            <Disc at={[0, 0, -3]} height={4} radius={53} />
            <Drum index={0} z={0} />
            <Drum index={1} z={23} />
            <TableSlab />
            <g className='ob-lid'>
                <Drum index={2} z={52} />
                <ellipse className='ob-fine' cx='0' cy='-72' rx='53' ry='30.6' />
                <ellipse className='ob-hair' cx='0' cy='-72' rx='33' ry='19' />
                {Array.from({ length: 8 }, (_, bolt) => {
                    const angle = (bolt / 8) * Math.PI * 2 + 0.2
                    const x = Math.cos(angle) * 43
                    const y = -72 + Math.sin(angle) * 24.8
                    return (
                        <g key={bolt}>
                            <ellipse
                                className='ob-bolt'
                                cx={x.toFixed(2)}
                                cy={y.toFixed(2)}
                                rx='2.4'
                                ry='1.5'
                            />
                            <path
                                className='ob-hair'
                                d={`M${(x - 1.2).toFixed(2)} ${(y - 0.6).toFixed(2)}l2.4 1.2`}
                            />
                        </g>
                    )
                })}
                <ellipse className='ob-left' cx='0' cy='-72' rx='15' ry='8.7' />
                <ellipse className='ob-top' cx='0' cy='-74' rx='15' ry='8.7' />
                <path className='ob-accent-fill' d='M0-78l7 4-7 4-7-4Z' />
                <path className='ob-shine' d='M-50-80A53 30.6 0 0 1-18-100.6' />
            </g>
        </g>
    )
}

const steps = Array.from({ length: 10 }, (_, index) => {
    const t = index / 9
    return {
        x: -54 + t * 100,
        y: 48 - t * 34 - Math.sin(t * Math.PI) * 14,
        heading: -0.34 - Math.cos(t * Math.PI) * 0.46,
        side: index % 2 === 0 ? (1 as const) : (-1 as const)
    }
})

const passers = Array.from({ length: 7 }, (_, index) => ({
    x: -6 + index * 5,
    y: 58 - index * 13.4,
    side: index % 2 === 0 ? (1 as const) : (-1 as const)
}))

const visits = [14, 24, 19, 36, 30, 46, 62]

function Column({ x, height, hot }: { x: number; height: number; hot: boolean }) {
    const ticks = Array.from({ length: Math.floor((height - 2) / 8) }, (_, tick) => (tick + 1) * 8)
    return (
        <>
            <Box at={[x, -54, 0]} className={hot ? 'ob-hot' : ''} size={[12, 12, height]} />
            {ticks.map((z) => (
                <path
                    className={hot ? 'ob-hair-hot' : 'ob-hair'}
                    d={line([
                        [x, -42, z],
                        [x + 12, -42, z],
                        [x + 12, -54, z]
                    ])}
                    key={z}
                />
            ))}
        </>
    )
}

export function SpoarScene() {
    const tops = visits.map((height, index): Vec => [-60 + index * 17.5 + 6, -48, height + 12])
    const points = tops.map(project)
    const last = steps[steps.length - 1]
    const [pinX, pinY] = project([last.x + 2, last.y - 5, 0])

    function delay(index: number) {
        return { animationDelay: `${(index * 0.3 - 3.2).toFixed(2)}s` }
    }

    return (
        <g transform='translate(0 4)'>
            <Shadow cy={30} rx={112} />
            <Box at={[-72, -66, -10]} size={[144, 134, 3]} />
            <Box at={[-68, -62, -6]} size={[136, 126, 6]} />
            {[-51, -34, -17, 0, 17, 34, 51].map((value) => (
                <g className='ob-grid' key={value}>
                    <path
                        d={line([
                            [value, -62, 0],
                            [value, 64, 0]
                        ])}
                    />
                    <path
                        d={line([
                            [-68, value, 0],
                            [68, value, 0]
                        ])}
                    />
                </g>
            ))}
            {Array.from({ length: 16 }, (_, index) => -60 + index * 8).map((x, index) => (
                <path
                    className='ob-hair'
                    d={line([
                        [x, 64, 0],
                        [x, 64, index % 4 === 0 ? -4 : -2]
                    ])}
                    key={x}
                />
            ))}
            {passers.map((step) => (
                <path
                    className='ob-faint-print'
                    d={footprint(step.x, step.y, -1.22, step.side, 0.86)}
                    key={step.y}
                />
            ))}
            <path className='ob-fine' d={rect(-62, -56, 125, 16, 0)} />
            {visits.map((height, index) => (
                <g className='ob-bar' key={height} style={delay(index * 1.42)}>
                    <Column
                        height={height}
                        hot={index === visits.length - 1}
                        x={-60 + index * 17.5}
                    />
                </g>
            ))}
            {points.map(([x, y], index) => (
                <g className='ob-step' key={x} style={delay(index * 1.42)}>
                    {index > 0 ? (
                        <path
                            className='ob-trend'
                            d={`M${points[index - 1].join(' ')}L${x} ${y}`}
                        />
                    ) : null}
                    <circle
                        className={index === points.length - 1 ? 'ob-node-hot' : 'ob-node'}
                        cx={x}
                        cy={y}
                        r='2.2'
                    />
                </g>
            ))}
            {steps.map((step, index) => (
                <path
                    className={`ob-step ${index === steps.length - 1 ? 'ob-accent-fill' : 'ob-print'}`}
                    d={footprint(step.x, step.y, step.heading, step.side, 1.1)}
                    key={step.x}
                    style={delay(index)}
                />
            ))}
            <g className='ob-step' style={delay(9.6)}>
                <ellipse className='ob-ripple' cx={pinX} cy={pinY} rx='9' ry='5.2' />
                <g className='ob-pin'>
                    <path
                        className='ob-hot-fill'
                        d={`M${pinX} ${pinY}c-2-8-9-11-9-19a9 9 0 0 1 18 0c0 8-7 11-9 19Z`}
                    />
                    <circle className='ob-pin-eye' cx={pinX} cy={pinY - 19} r='3.4' />
                </g>
            </g>
        </g>
    )
}

const FRONT = 20
const SLOT = 12

function Photo() {
    const z = SLOT
    const far = FRONT + 72
    return (
        <g className='ob-photo'>
            <path className='ob-paper' d={rect(-32, FRONT - 4, 64, far - FRONT + 4, z)} />
            <path className='ob-left' d={rect(-27, FRONT + 2, 54, far - 16 - FRONT, z)} />
            <path className='ob-head' d={rect(-27, FRONT + 2, 54, 7, z)} />
            {[-23, -19, -15].map((x, index) => {
                const [cx, cy] = project([x, FRONT + 5.5, z])
                return (
                    <ellipse
                        className={index === 0 ? 'ob-led' : 'ob-hole'}
                        cx={cx}
                        cy={cy}
                        key={x}
                        rx='1.2'
                        ry='.8'
                    />
                )
            })}
            {[34, 40, 46, 52, 58, 64].map((y, index) => (
                <path
                    className={index % 3 === 0 ? 'ob-line' : 'ob-text ob-thin'}
                    d={row(-21, [10, -2, 6, -8, 8, 0][index], y, z)}
                    key={y}
                />
            ))}
            <path className='ob-accent-soft' d={rect(-24, 37, 38, 18, z)} />
            <path className='ob-accent ob-thin' d={rect(-24, 37, 38, 18, z)} />
            {[
                [-24, 37],
                [14, 37],
                [14, 55],
                [-24, 55]
            ].map(([x, y]) => (
                <path
                    className='ob-handle'
                    d={rect(x - 1.4, y - 1.4, 2.8, 2.8, z)}
                    key={`${x}-${y}`}
                />
            ))}
            <path
                className='ob-accent'
                d={`${line([
                    [22, 69, z],
                    [16, 58, z]
                ])}${line([
                    [22, 60, z],
                    [16, 58, z],
                    [16, 64, z]
                ])}`}
            />
            <path className='ob-text ob-thin' d={row(-24, -4, 83, z)} />
        </g>
    )
}

function spokes(y0: number, y1: number, radius: number, count: number) {
    return Array.from({ length: count }, (_, index) => (index / count) * Math.PI * 2)
        .filter((angle) => Math.cos(angle) + Math.sin(angle) > 0.12)
        .map((angle) =>
            line([
                [Math.cos(angle) * radius, y0, 46 + Math.sin(angle) * radius],
                [Math.cos(angle) * radius, y1, 46 + Math.sin(angle) * radius]
            ])
        )
        .join('')
}

function Lens() {
    const flange = barrel(0, FRONT, FRONT + 4, 46, 23)
    const grip = barrel(0, FRONT + 4, FRONT + 12, 46, 19)
    const nose = barrel(0, FRONT + 12, FRONT + 18, 46, 15)
    const glass = FRONT + 18
    return (
        <>
            <path className='ob-left ob-bare' d={flange.side} />
            <path className='ob-line' d={flange.edges} />
            <path className='ob-top' d={face(circleXZ(0, FRONT + 4, 46, 23))} />
            <path className='ob-left ob-bare' d={grip.side} />
            <path className='ob-knurl' d={spokes(FRONT + 4.6, FRONT + 11.4, 19, 44)} />
            <path className='ob-line' d={grip.edges} />
            <path className='ob-top' d={face(circleXZ(0, FRONT + 12, 46, 19))} />
            <path className='ob-left ob-bare' d={nose.side} />
            <path className='ob-hair' d={face(circleXZ(0, FRONT + 15, 46, 15))} />
            <path className='ob-left ob-bare' d={nose.side} />
            <path className='ob-line' d={nose.edges} />
            <path className='ob-right' d={face(circleXZ(0, glass, 46, 15))} />
            <path className='ob-fine' d={face(circleXZ(0, glass, 46, 12.6))} />
            <path className='ob-glass' d={face(circleXZ(0, glass, 46, 10.4))} />
            <path className='ob-line' d={face(circleXZ(0, glass, 46, 6.6))} />
            <path className='ob-accent-fill' d={face(circleXZ(0, glass, 46, 2.8))} />
            <path className='ob-glint' d={line(circleXZ(0, glass, 46, 8.4).slice(15, 22))} />
        </>
    )
}

const stripes = ['ob-accent-fill', 'ob-stripe-a', 'ob-stripe-b', 'ob-stripe-c']

export function KiekjeScene() {
    const [buttonX, buttonY] = project([31, -4, 89])
    const [dialX, dialY] = project([-28, -2, 94])
    const [sparkX, sparkY] = project([-34, FRONT, 70])

    function front(x: number, z: number, w: number, h: number, y = FRONT) {
        return face([
            [x, y, z],
            [x + w, y, z],
            [x + w, y, z + h],
            [x, y, z + h]
        ])
    }

    return (
        <g transform='translate(26 22)'>
            <ellipse className='ob-shadow' cx='-22' cy='32' rx='104' ry='32' />
            <path className='ob-strap' d='M-30-84C-52-86-70-64-64-40S-74-4-92 2' />
            <Box at={[-50, -26, 0]} size={[100, 46, 24]} />
            <path
                className='ob-fine'
                d={line([
                    [-50, FRONT, 20],
                    [50, FRONT, 20],
                    [50, -26, 20]
                ])}
            />
            {[-20, -14, -8, -2, 4].map((y) => (
                <path
                    className='ob-vent'
                    d={line([
                        [50, y, 6],
                        [50, y, 15]
                    ])}
                    key={y}
                />
            ))}
            <Box at={[-46, -22, 24]} size={[92, 42, 60]} />
            {Array.from({ length: 12 }, (_, index) => 30 + index * 4).map((z) => (
                <path
                    className='ob-hair'
                    d={line([
                        [46, 14, z],
                        [46, -16, z]
                    ])}
                    key={z}
                />
            ))}
            {stripes.map((name, index) => (
                <path className={name} d={front(-9 + index * 4.6, 24.6, 3.6, 59)} key={name} />
            ))}
            {[-41, 41].flatMap((x) =>
                [29].map((z) => (
                    <path className='ob-hole' d={face(circleXZ(x, FRONT, z, 1.4, 12))} key={x} />
                ))
            )}
            <path
                className='ob-slot'
                d={line([
                    [-36, FRONT, SLOT],
                    [36, FRONT, SLOT]
                ])}
            />
            <defs>
                <clipPath id='ob-slot-clip'>
                    <path d={rect(-60, FRONT, 120, 140, SLOT)} />
                </clipPath>
            </defs>
            <g clipPath='url(#ob-slot-clip)'>
                <Photo />
            </g>
            <path className='ob-left' d={front(-43, 64, 20, 17)} />
            <path className='ob-flash' d={front(-41, 66, 16, 13)} />
            <path
                className='ob-hair'
                d={[-37, -33, -29]
                    .map((x) =>
                        line([
                            [x, FRONT, 66],
                            [x, FRONT, 79]
                        ])
                    )
                    .join('')}
            />
            <path className='ob-left' d={front(25, 65, 17, 16)} />
            <path className='ob-dark ob-edge' d={front(28, 68, 11, 10)} />
            <path
                className='ob-glint'
                d={line([
                    [30, FRONT, 75],
                    [33, FRONT, 75]
                ])}
            />
            <Lens />
            <Box at={[-42, -18, 84]} size={[84, 34, 5]} />
            <Box at={[-13, -12, 89]} size={[28, 20, 7]} />
            <path
                className='ob-dark ob-edge'
                d={face([
                    [-9, 8, 90.8],
                    [11, 8, 90.8],
                    [11, 8, 94.4],
                    [-9, 8, 94.4]
                ])}
            />
            <path className='ob-left' d={`M${dialX - 8.6} ${dialY}v5a8.6 5 0 0 0 17.2 0v-5Z`} />
            <path
                className='ob-knurl'
                d={Array.from({ length: 9 }, (_, index) => {
                    const angle = -1.3 + index * 0.325
                    return `M${(dialX + Math.sin(angle) * 8.6).toFixed(2)} ${(dialY + Math.cos(angle) * 5).toFixed(2)}v4.8`
                }).join('')}
            />
            <ellipse className='ob-top' cx={dialX} cy={dialY} rx='8.6' ry='5' />
            <path className='ob-accent ob-thin' d={`M${dialX} ${dialY}l4.4 1.6`} />
            <ellipse className='ob-right' cx={buttonX} cy={buttonY} rx='10.4' ry='6' />
            <g className='ob-press'>
                <path
                    className='ob-hot-fill'
                    d={`M${buttonX - 7.4} ${buttonY - 5}v4a7.4 4.2 0 0 0 14.8 0v-4Z`}
                />
                <ellipse className='ob-hot-fill' cx={buttonX} cy={buttonY - 5} rx='7.4' ry='4.2' />
            </g>
            <g className='ob-spark' transform={`translate(${sparkX} ${sparkY})`}>
                <path
                    className='ob-accent'
                    d='M-15-8l-9-5M-18 2l-11 1M-10-16l-5-9M-14 10l-8 5M-21-3l-5-1M-13-13l-4-4'
                />
            </g>
        </g>
    )
}
