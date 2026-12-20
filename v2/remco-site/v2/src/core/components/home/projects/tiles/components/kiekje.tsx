import { barrel, circleXZ, face, line, project, rect, type Vec } from '../utils/iso'
import { GLASS, PICTURE, shots, turn } from './kiekje-shots'
import { Box, Floor, Ground } from './solids'

import '../styles/kiekje.css'

const MONITOR = { x: -80, y: -40, z: 14, w: 116, h: 70 }
const BEZEL = 4
const PAPER = { w: 56, h: 43, edge: 3 }
const FACE = -56
const MIDDLE = 30
const SLOT = 13
const PILE = { x: -47, y: 2, z: 9 }

function upright(x: number, z: number, w: number, h: number, y: number) {
    return face([
        [x, y, z],
        [x + w, y, z],
        [x + w, y, z + h],
        [x, y, z + h]
    ])
}

const { w, h } = PICTURE

const tools = [
    <path d='M1.4 5L5 1.4M2.6 1.4H5V3.8' key='arrow' />,
    <g key='steps'>
        <circle cx='3.2' cy='3.2' r='2.2' />
        <path d='M3.2 2.2V4.2' />
    </g>,
    <path d='M1.2 1.2H3.2V3.2H1.2ZM3.2 3.2H5.2V5.2H3.2Z' key='pixelate' />
]

function Toolbar({ active }: { active: number }) {
    return (
        <g className='ob-kiekje-toolbar' transform={`translate(${w / 2 - 12} ${h + 3})`}>
            <path className='ob-kiekje-tools' d='M0 0H24V6.4H0Z' />
            {tools.map((tool, index) => (
                <g
                    className={index === active ? 'ob-kiekje-tool-on' : 'ob-kiekje-tool'}
                    key={tool.key}
                    transform={`translate(${0.8 + index * 8} 0)`}
                >
                    {index === active ? (
                        <path className='ob-kiekje-tool-back' d='M-.8 0H7.2V6.4H-.8Z' />
                    ) : null}
                    {tool}
                </g>
            ))}
        </g>
    )
}

const corners = [
    [0, 0],
    [w / 2, 0],
    [w, 0],
    [w, h / 2],
    [w, h],
    [w / 2, h],
    [0, h],
    [0, h / 2]
]

function Selection({ active }: { active: number }) {
    return (
        <g>
            <path className='ob-kiekje-edge' d={`M0 0H${w}`} pathLength='1' />
            <path className='ob-kiekje-edge' d={`M0 0V${h}`} pathLength='1' />
            <g className='ob-kiekje-edge-right'>
                <path className='ob-kiekje-edge' d={`M${w} 0V${h}`} pathLength='1' />
            </g>
            <g className='ob-kiekje-edge-low'>
                <path className='ob-kiekje-edge' d={`M0 ${h}H${w}`} pathLength='1' />
            </g>
            {corners.map(([x, y]) => (
                <path
                    className='ob-kiekje-grip'
                    d={`M${x - 1.3} ${y - 1.3}h2.6v2.6h-2.6Z`}
                    key={`${x}-${y}`}
                />
            ))}
            <Toolbar active={active} />
        </g>
    )
}

function Screen() {
    const glass = MONITOR.y
    const origin = project([MONITOR.x + BEZEL, glass, MONITOR.z + MONITOR.h - BEZEL])
    return (
        <g transform={`matrix(.866 .5 0 1 ${origin.join(' ')})`}>
            <path className='ob-dark ob-edge' d={`M0 0H${GLASS.w}V${GLASS.h}H0Z`} />
            <g clipPath='url(#ob-kiekje-glass)'>
                {shots.map(({ name, tool, x, y, Window, Mark }, round) => {
                    const delay = turn(round)
                    return (
                        <g className='ob-kiekje-space' key={name} style={delay}>
                            <Window live />
                            <g className='ob-kiekje-overlay' transform={`translate(${x} ${y})`}>
                                <rect
                                    className='ob-kiekje-dim'
                                    height={GLASS.h * 2}
                                    width={GLASS.w * 2}
                                    x={-GLASS.w}
                                    y={-GLASS.h}
                                />
                                <Mark />
                                <Selection active={tool} />
                            </g>
                        </g>
                    )
                })}
                <path className='ob-kiekje-flash' d={`M0 0H${GLASS.w}V${GLASS.h}H0Z`} />
                <path
                    className='ob-kiekje-cursor'
                    d='M0 0V8.4L2.2 6.4L3.8 9.8L5.4 9L3.8 5.8H6.6Z'
                />
            </g>
        </g>
    )
}

function Monitor() {
    const { x, y, z, w: width, h: height } = MONITOR
    const [ledX, ledY] = project([x + width - 6, y, z + 2])
    return (
        <g>
            <Box at={[-44, y - 14, 0]} className='m-ink' size={[44, 26, 3]} />
            <Box at={[-30, y - 9, 3]} className='m-cream' size={[16, 5, 16]} />
            <Box at={[x, y - 5, z]} className='m-cream' size={[width, 5, height]} />
            <Screen />
            <circle className='ob-led ob-kiekje-live' cx={ledX} cy={ledY} r='1.1' />
        </g>
    )
}

const cable = `M${project([-32, MONITOR.y + 12, 0]).join(' ')}C${project([-32, -8, 0]).join(' ')} ${project([-48, -2, 0]).join(' ')} ${project([-54, -12, 0]).join(' ')}S${project([-66, -16, 0]).join(' ')} ${project([-72, -4, 4]).join(' ')}`

const paperAxes = '.866 -.5 .866 .5'

function Print({ round }: { round: number }) {
    const { x, y, name, Window, Mark } = shots[round]
    const [left, top] = project([PILE.x, PILE.y + PAPER.w, PILE.z])
    return (
        <g className='m-cream' transform={`matrix(${paperAxes} ${left} ${top})`}>
            <path className='ob-top' d={`M0 0H${PAPER.w}V${PAPER.h}H0Z`} />
            <g transform={`translate(${PAPER.edge} ${PAPER.edge})`}>
                <path className='ob-dark ob-edge' d={`M0 0H${w}V${h}H0Z`} />
                <g clipPath='url(#ob-kiekje-crop)'>
                    <g transform={`translate(${-x} ${-y})`}>
                        <Window />
                    </g>
                    <Mark />
                </g>
            </g>
            <text className='ob-kiekje-caption' x={PAPER.edge} y={PAPER.h - 3}>
                {name}
            </text>
        </g>
    )
}

const sheets = [
    { x: 1.6, y: -1.4, z: 3 },
    { x: -1.2, y: 1.2, z: 5 },
    { x: 0, y: 0, z: 7 }
]

function Gallery() {
    const { x, y } = PILE
    return (
        <g>
            <Box at={[x - 6, y - 6, 0]} className='m-blue' size={[PAPER.h + 12, PAPER.w + 12, 3]} />
            <g className='ob-kiekje-pile'>
                {sheets.map((sheet) => (
                    <Box
                        at={[x + sheet.x, y + sheet.y, sheet.z]}
                        className='m-cream'
                        key={sheet.z}
                        size={[PAPER.h, PAPER.w, 2]}
                    />
                ))}
                {shots.map(({ name }, round) => (
                    <g className='ob-kiekje-kept' key={name} style={turn(round)}>
                        <Print round={round} />
                    </g>
                ))}
            </g>
        </g>
    )
}

function Prints() {
    return (
        <g clipPath='url(#ob-kiekje-slot)'>
            {shots.map(({ name }, round) => (
                <g className='ob-kiekje-print' key={name} style={turn(round)}>
                    <Print round={round} />
                </g>
            ))}
        </g>
    )
}

const LENS = 39

function spokes(from: number, to: number, radius: number, count: number) {
    return Array.from({ length: count }, (_, index) => (index / count) * Math.PI * 2)
        .filter((angle) => Math.cos(angle) + Math.sin(angle) > 0.12)
        .map((angle) =>
            line([
                [MIDDLE + Math.cos(angle) * radius, from, LENS + Math.sin(angle) * radius],
                [MIDDLE + Math.cos(angle) * radius, to, LENS + Math.sin(angle) * radius]
            ])
        )
        .join('')
}

function Lens() {
    const flange = barrel(MIDDLE, FACE, FACE + 3, LENS, 16)
    const grip = barrel(MIDDLE, FACE + 3, FACE + 9, LENS, 13.4)
    const nose = barrel(MIDDLE, FACE + 9, FACE + 13, LENS, 10.8)
    const glass = FACE + 13
    return (
        <g className='m-steel'>
            <path className='ob-left ob-bare' d={flange.side} />
            <path className='ob-line' d={flange.edges} />
            <path className='ob-top' d={face(circleXZ(MIDDLE, FACE + 3, LENS, 16))} />
            <path className='ob-left ob-bare' d={grip.side} />
            <path className='ob-knurl' d={spokes(FACE + 3.5, FACE + 8.5, 13.4, 36)} />
            <path className='ob-line' d={grip.edges} />
            <path className='ob-top' d={face(circleXZ(MIDDLE, FACE + 9, LENS, 13.4))} />
            <path className='ob-left ob-bare' d={nose.side} />
            <path className='ob-line' d={nose.edges} />
            <path className='ob-right' d={face(circleXZ(MIDDLE, glass, LENS, 10.8))} />
            <path className='ob-glass' d={face(circleXZ(MIDDLE, glass, LENS, 8))} />
            {Array.from({ length: 7 }, (_, blade) => {
                const angle = (blade / 7) * Math.PI * 2
                return (
                    <path
                        className='ob-fine'
                        d={line([
                            [MIDDLE + Math.cos(angle) * 8, glass, LENS + Math.sin(angle) * 8],
                            [
                                MIDDLE + Math.cos(angle + 1.5) * 3.4,
                                glass,
                                LENS + Math.sin(angle + 1.5) * 3.4
                            ]
                        ])}
                        key={blade}
                    />
                )
            })}
            <path
                className='ob-accent-fill ob-kiekje-iris'
                d={face(circleXZ(MIDDLE, glass, LENS, 3.4, 7))}
            />
            <path className='ob-glint' d={line(circleXZ(MIDDLE, glass, LENS, 6.4).slice(3, 9))} />
        </g>
    )
}

const stripes = ['m-red', 'm-pink', 'm-mint', 'm-cream']

function CameraBody() {
    const [dialX, dialY] = project([50, -74, 64])
    const [buttonX, buttonY] = project([11, -70, 60])
    const back = FACE - 36
    return (
        <g className='m-cream'>
            <Box at={[-2, back, 0]} size={[64, 36, 20]} />
            <path
                className='ob-fine'
                d={line([
                    [-2, FACE, 16.6],
                    [62, FACE, 16.6],
                    [62, back, 16.6]
                ])}
            />
            {[-86, -81, -76, -71].map((y) => (
                <path
                    className='ob-vent'
                    d={line([
                        [62, y, 5],
                        [62, y, 12]
                    ])}
                    key={y}
                />
            ))}
            <path
                className='ob-slot'
                d={line([
                    [1, FACE, SLOT - 4],
                    [59, FACE, SLOT - 4]
                ])}
            />
            <Box at={[1, back + 3, 20]} className='m-ink' size={[58, 33, 36]} />
            {Array.from({ length: 8 }, (_, index) => 24 + index * 4).map((z) => (
                <path
                    className='ob-hair'
                    d={line([
                        [59, FACE - 4, z],
                        [59, back + 7, z]
                    ])}
                    key={z}
                />
            ))}
            {stripes.map((name, index) => (
                <path
                    className={`${name} ob-left`}
                    d={upright(MIDDLE - 10 + index * 5, 20, 5, 36, FACE)}
                    key={name}
                />
            ))}
            <path className='ob-left' d={upright(2.6, 42, 12, 11, FACE)} />
            <path className='ob-kiekje-bulb' d={upright(3.8, 43.2, 9.6, 8.6, FACE)} />
            <path className='ob-left' d={upright(47, 42, 10, 10, FACE)} />
            <path className='ob-dark ob-edge' d={upright(49, 44, 6, 6, FACE)} />
            <Box at={[3, back + 6, 56]} size={[54, 27, 4]} />
            <Box at={[22, back + 10, 60]} className='m-ink' size={[18, 17, 5]} />
            <path className='ob-left' d={`M${dialX - 7} ${dialY}v4a7 4 0 0 0 14 0v-4Z`} />
            <ellipse className='ob-top' cx={dialX} cy={dialY} rx='7' ry='4' />
            <path className='ob-accent ob-thin' d={`M${dialX} ${dialY}l3.6 1.4`} />
            <ellipse className='ob-right' cx={buttonX} cy={buttonY} rx='8.6' ry='5' />
            <g className='ob-kiekje-press'>
                <path
                    className='m-red ob-left'
                    d={`M${buttonX - 6} ${buttonY - 4.6}v4a6 3.4 0 0 0 12 0v-4Z`}
                />
                <ellipse className='m-red ob-top' cx={buttonX} cy={buttonY - 4.6} rx='6' ry='3.4' />
            </g>
        </g>
    )
}

const rays = Array.from({ length: 32 }, (_, index) => {
    const angle = (index / 32) * Math.PI * 2
    const from = 18 + (index % 2) * 7
    const to = [86, 40, 62, 48][index % 4]
    const x = Math.cos(angle)
    const y = Math.sin(angle)
    return `M${(x * from).toFixed(1)} ${(y * from).toFixed(1)}L${(x * to).toFixed(1)} ${(y * to).toFixed(1)}`
}).join('')

const bulb: Vec = [FACE, 8.6, 47.5]

function Flash() {
    return (
        <g transform={`translate(${project(bulb).join(' ')})`}>
            <circle className='ob-kiekje-glow' fill='url(#ob-kiekje-halo)' r='150' />
            <path className='ob-kiekje-burst' d={rays} />
        </g>
    )
}

export function KiekjeScene() {
    return (
        <g transform='translate(32 47)'>
            <defs>
                <radialGradient id='ob-kiekje-halo'>
                    <stop offset='0' stopColor='oklch(0.95 0.07 75)' stopOpacity='0.75' />
                    <stop offset='0.35' stopColor='oklch(0.72 0.17 52)' stopOpacity='0.24' />
                    <stop offset='1' stopColor='oklch(0.72 0.17 52)' stopOpacity='0' />
                </radialGradient>
                <clipPath id='ob-kiekje-glass'>
                    <path d={`M0 0H${GLASS.w}V${GLASS.h}H0Z`} />
                </clipPath>
                <clipPath id='ob-kiekje-pane'>
                    <path d={`M6 9H102V${GLASS.h}H6Z`} />
                </clipPath>
                <clipPath id='ob-kiekje-crop'>
                    <path d={`M0 0H${w}V${h}H0Z`} />
                </clipPath>
                <clipPath id='ob-kiekje-slot'>
                    <path d={rect(FACE, -400, 600, 800, SLOT - 4)} />
                </clipPath>
            </defs>
            <Ground along='y' at={[34, 47, 0]} kind='noun, Dutch' meaning='a snapshot' />
            <Monitor />
            <path className='ob-cable' d={cable} />
            <path className='ob-kiekje-pulse ob-kiekje-pulse-out' d={cable} pathLength='1' />
            <path className='ob-kiekje-pulse ob-kiekje-pulse-in' d={cable} pathLength='1' />
            <g className='ob-kiekje-camera'>
                <Flash />
            </g>
            <Gallery />
            <g className='ob-kiekje-camera'>
                <g className='ob-kiekje-flip' transform='scale(-1 1)'>
                    <CameraBody />
                </g>
            </g>
            <Prints />
            <g className='ob-kiekje-camera'>
                <g className='ob-kiekje-flip' transform='scale(-1 1)'>
                    <Lens />
                </g>
            </g>
        </g>
    )
}

export function KiekjeBase() {
    return (
        <g transform='translate(32 47)'>
            <Floor center={[32, 47]} seed='kiekje' />
            <ellipse className='ob-shadow' cx='-30' cy='-6' rx='96' ry='34' />
        </g>
    )
}
