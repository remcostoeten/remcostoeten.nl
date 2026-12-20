import { face, line, project, rect, type Vec } from '../utils/iso'
import { Box, Disc, Floor, Ground, Shadow } from './solids'

const FRONT = 14
const SIDE = 44
const TOP = 88
const WIDTH = 40
const HEIGHT = 24

type Drawer = {
    names: readonly [string, string, string]
    x: number
    z: number
    depth: number
    motion: string
}

const closed: readonly Drawer[] = [
    { names: ['Turso', 'Supabase', 'Neon'], x: -42, z: 5, depth: 0, motion: '' },
    { names: ['MySQL', 'Valkey', 'libSQL'], x: -42, z: 32, depth: 0, motion: '' },
    { names: ['MariaDB', 'SQL Server', 'Vercel'], x: 2, z: 59, depth: 0, motion: '' }
]

const search: Drawer = {
    names: ['Postgres', 'Redis', 'SQLite'],
    x: -42,
    z: 59,
    depth: 52,
    motion: 'ob-drawer-a'
}
const lower: Drawer = {
    names: ['D1', 'Cockroach', 'Parquet'],
    x: 2,
    z: 5,
    depth: 42,
    motion: 'ob-drawer-b'
}
const middle: Drawer = {
    names: ['DuckDB', 'CSV', 'JSON'],
    x: 2,
    z: 32,
    depth: 20,
    motion: 'ob-drawer-c'
}

const ROUND = 7
const queries = ['SELECT *', 'HGETALL u:1', 'db.select()']
const QUERY_SIZE = 4.8

function delay(round: number, extra = 0) {
    const start = round === 0 ? 0 : (round - queries.length) * ROUND
    return { animationDelay: `${(start + extra).toFixed(2)}s` }
}

function at(percent: number) {
    return `${(percent / queries.length).toFixed(2)}%`
}

const queryKeyframes = queries
    .map((query, index) => {
        const typing = `animation-timing-function:steps(${query.length})`
        const end = `translateX(${(query.length * QUERY_SIZE * 0.6).toFixed(1)}px)`
        const hidden = 'clip-path:inset(-2px 100% -2px 0)'
        const shown = 'clip-path:inset(-2px 0 -2px 0)'
        const text = `@keyframes ob-query-${index}{0%,${at(2)}{${hidden};${typing}}${at(14)},${at(93)}{${shown};${typing}}${at(97)},100%{${hidden}}}`
        const caret = `@keyframes ob-caret-${index}{0%,${at(2)}{opacity:1;transform:none;${typing}}${at(14)},${at(93)}{opacity:1;transform:${end};${typing}}${at(97)},${at(99.9)}{opacity:1;transform:none;animation-timing-function:steps(1)}${at(100)},99.9%{opacity:0;transform:none;animation-timing-function:steps(1)}100%{opacity:1;transform:none}}`
        return text + caret
    })
    .join('')

function front(x: number, z: number, w: number, h: number, y: number) {
    return face([
        [x, y, z],
        [x + w, y, z],
        [x + w, y, z + h],
        [x, y, z + h]
    ])
}

function across(x: number, to: number, y: number, z: number) {
    return line([
        [x, y, z],
        [to, y, z]
    ])
}

function Panel({ drawer, hot = false }: { drawer: Drawer; hot?: boolean }) {
    const { x, z, names } = drawer
    const y = FRONT + 3
    const [labelX, labelY] = project([x + WIDTH / 2, y, z + 14.4])
    const [ledX, ledY] = project([x + 35.4, y, z + 4.6])
    return (
        <g className='m-cream'>
            <Box at={[x, FRONT, z]} size={[WIDTH, 3, HEIGHT]} />
            <path className='ob-hair' d={front(x + 2, z + 2, WIDTH - 4, HEIGHT - 4, y)} />
            <path className='ob-dark ob-edge' d={front(x + 5, z + 12, WIDTH - 10, 8.6, y)} />
            <g clipPath='url(#ob-slot)' transform={`matrix(.866 .5 0 1 ${labelX} ${labelY})`}>
                {names.map((name, round) => (
                    <text
                        className={`ob-label ob-name ${hot ? 'ob-label-hot' : ''}`}
                        key={name}
                        style={{
                            ...delay(round, (x + 42) / 400 + (59 - z) / 300),
                            fontSize: name.length > 8 ? 4.6 : undefined
                        }}
                        textAnchor='middle'
                    >
                        {name}
                    </text>
                ))}
            </g>
            <path className='ob-dark' d={front(x + 12, z + 4, 16, 4.6, y)} />
            <path className='ob-pull' d={across(x + 12.6, x + 27.4, y + 2, z + 7.4)} />
            <circle
                className={hot ? 'ob-led' : 'ob-led ob-blink'}
                cx={ledX}
                cy={ledY}
                r='1.2'
                style={{ animationDelay: `${(x * 7 + z * 3) % 11}s` }}
            />
        </g>
    )
}

function Card({ drawer, y, index }: { drawer: Drawer; y: number; index: number }) {
    const tab = drawer.x + 4 + (index % 4) * 8
    const z = drawer.z
    return (
        <g className={index % 3 === 0 ? 'm-pink' : 'm-mint'}>
            <path
                className='ob-top'
                d={face([
                    [drawer.x + 2, y, z + 8],
                    [drawer.x + WIDTH - 2, y, z + 8],
                    [drawer.x + WIDTH - 2, y, z + 19],
                    [tab + 7, y, z + 19],
                    [tab + 6, y, z + 22],
                    [tab + 1, y, z + 22],
                    [tab, y, z + 19],
                    [drawer.x + 2, y, z + 19]
                ])}
            />
            <path className='ob-hair' d={across(drawer.x + 4, drawer.x + WIDTH - 4, y, z + 16.6)} />
        </g>
    )
}

const record = [
    { to: 14, rest: 27 },
    { to: 10, rest: 24 },
    { to: 13, rest: 29 },
    { to: 9, rest: 26 }
]

function Record({ drawer, y }: { drawer: Drawer; y: number }) {
    const x = drawer.x + 2
    const z = drawer.z - 14
    return (
        <g className='ob-record m-steel'>
            <path className='ob-left' d={front(x, z, 36, 36, y)} />
            <path className='m-red ob-left' d={front(x, z + 29, 36, 7, y)} />
            <path className='ob-line ob-thin' d={across(x + 3, x + 15, y, z + 32.4)} />
            <path className='ob-hair' d={front(x + 17.5, z, 0, 29, y)} />
            <path className='ob-accent-soft' d={front(x, z + 15.4, 36, 6.4, y)} />
            {record.map(({ to, rest }, index) => {
                const level = z + 25.2 - index * 6.6
                const hot = index === 1
                return (
                    <g key={level}>
                        <path
                            className={hot ? 'ob-accent ob-thin' : 'ob-line ob-thin'}
                            d={across(x + 3, x + to, y, level)}
                        />
                        <path
                            className={hot ? 'ob-accent ob-thin' : 'ob-text ob-thin'}
                            d={across(x + 20.5, x + rest + 4, y, level)}
                        />
                        <path className='ob-hair' d={across(x, x + 36, y, level - 3.3)} />
                    </g>
                )
            })}
        </g>
    )
}

function Pulled({ drawer, hot = false }: { drawer: Drawer; hot?: boolean }) {
    const { x, z, depth, motion } = drawer
    const back = FRONT - depth - 8
    const cards = Array.from(
        { length: Math.floor((depth + 4) / 5) },
        (_, index) => back + 5 + index * 5
    )
    const split = Math.floor(cards.length * 0.5)
    const clip = `${motion}-clip`
    const right = x + WIDTH
    return (
        <g>
            <defs>
                <clipPath id={clip}>
                    <path
                        d={face([
                            [x, FRONT, z + HEIGHT],
                            [right, FRONT, z + HEIGHT],
                            [right, FRONT, z],
                            [right, FRONT + 90, z],
                            [x, FRONT + 90, z],
                            [x, FRONT + 90, z + HEIGHT]
                        ])}
                    />
                </clipPath>
            </defs>
            <path className='ob-dark ob-edge' d={front(x, z, WIDTH, HEIGHT, FRONT)} />
            <g clipPath={`url(#${clip})`}>
                <g className={motion}>
                    <path className='ob-dark' d={rect(x, back, WIDTH, FRONT - back, z + 17)} />
                    <path
                        className='ob-line ob-edge'
                        d={line([
                            [x + 1, back, z + 17],
                            [x + 1, FRONT, z + 17]
                        ])}
                    />
                    {cards.slice(0, split).map((y, index) => (
                        <Card drawer={drawer} index={index} key={y} y={y} />
                    ))}
                </g>
            </g>
            {hot ? (
                <g className={motion}>
                    <Record drawer={drawer} y={cards[split] - 2.5} />
                </g>
            ) : null}
            <g clipPath={`url(#${clip})`}>
                <g className={motion}>
                    {cards.slice(split).map((y, index) => (
                        <Card drawer={drawer} index={index + split} key={y} y={y} />
                    ))}
                    <path
                        className='m-cream ob-right'
                        d={face([
                            [right - 1, back, z + 1],
                            [right - 1, FRONT, z + 1],
                            [right - 1, FRONT, z + 17],
                            [right - 1, back, z + 17]
                        ])}
                    />
                    <path
                        className='ob-hair'
                        d={line([
                            [right - 1, back, z + 8],
                            [right - 1, FRONT, z + 8]
                        ])}
                    />
                </g>
            </g>
            <g className={motion}>
                <Panel drawer={drawer} hot={hot} />
            </g>
        </g>
    )
}

const SCREEN = { x: -43, y: 2, z: TOP + 7, w: 43, h: 28 }

const results = [
    { to: 12, rest: 30 },
    { to: 9, rest: 25 },
    { to: 13, rest: 33 }
]

function Screen() {
    const { x, y, z, w, h } = SCREEN
    const glass = y + 5
    const [textX, textY] = project([x + 5, glass, z + h - 9])
    return (
        <g className='m-cream'>
            <Box at={[x + 10, y - 3, TOP + 3]} size={[w - 20, 11, 1.6]} />
            <Box at={[x + 18, y, TOP + 4]} size={[w - 36, 4, 4]} />
            <Box at={[x, y, z]} size={[w, 5, h]} />
            <path
                className='ob-dark ob-edge'
                d={front(x + 2.4, z + 2.4, w - 4.8, h - 4.8, glass)}
            />
            <g transform={`matrix(.866 .5 0 1 ${textX} ${textY})`}>
                {queries.map((query, round) => (
                    <g key={query}>
                        <text
                            className='ob-label ob-query'
                            style={{ ...delay(round), animationName: `ob-query-${round}` }}
                        >
                            {query}
                        </text>
                        <path
                            className='ob-caret'
                            d='M.6 1.2h2.6'
                            style={{ ...delay(round), animationName: `ob-caret-${round}` }}
                        />
                    </g>
                ))}
            </g>
            {results.map(({ to, rest }, index) => {
                const level = z + h - 14 - index * 4
                return (
                    <path
                        className={`ob-result ${index === 1 ? 'ob-result-hot' : ''}`}
                        d={
                            across(x + 5, x + to, glass, level) +
                            across(x + 18, x + rest, glass, level)
                        }
                        key={level}
                        style={{ animationDelay: `${index * 0.12}s` }}
                    />
                )
            })}
        </g>
    )
}

const lead = line([
    [SCREEN.x + SCREEN.w, SCREEN.y + 1, TOP + 3],
    [12, SCREEN.y + 1, TOP + 3],
    [12, -10, TOP + 3]
])

function Store() {
    const at: Vec = [18, -14, 0]
    const [x, y] = project(at)
    const rx = 15 * 1.2247
    const ry = 15 * 0.7071
    return (
        <g>
            {[0, 1, 2].map((layer) => {
                const z = TOP + 3 + layer * 9
                return (
                    <g className='m-pink' key={layer}>
                        <Disc at={[at[0], at[1], z]} height={8} radius={15} />
                        <path
                            className='ob-run'
                            d={`M${x - rx} ${y - z - 2.6}A${rx} ${ry} 0 0 0 ${x + rx} ${y - z - 2.6}`}
                            style={{ animationDelay: `${layer * -0.5}s` }}
                        />
                    </g>
                )
            })}
            <ellipse className='ob-hair' cx={x} cy={y - TOP - 29} rx={rx * 0.66} ry={ry * 0.66} />
            <ellipse className='ob-accent-fill' cx={x} cy={y - TOP - 29} rx='3.4' ry='2' />
        </g>
    )
}

const cable = `M${project([34, -14, TOP + 5]).join(' ')}C${project([48, -14, TOP + 6]).join(' ')} ${project([47, -14, TOP]).join(' ')} ${project([47, -16, 62]).join(' ')}S${project([50, -18, 6]).join(' ')} ${project([58, -22, 0]).join(' ')}S${project([92, -44, 0]).join(' ')} ${project([98, -22, 0]).join(' ')}`

export function DoraScene() {
    const [plugX, plugY] = project([98, -22, 0])
    return (
        <g transform='translate(8 42)'>
            <style>{queryKeyframes}</style>
            <defs>
                <clipPath id='ob-slot'>
                    <rect height='8' width='29.4' x='-14.7' y='-5.9' />
                </clipPath>
            </defs>
            <Ground along='x' at={[-52, 82, 0]} kind='name' meaning='the explorah' />
            <Box at={[-SIDE + 3, -37, 0]} className='m-ink' size={[SIDE * 2 - 6, FRONT + 34, 4]} />
            <Box at={[-SIDE, -40, 3]} className='m-yellow' size={[SIDE * 2, FRONT + 40, TOP - 3]} />
            {[
                [9, 34],
                [47, 34]
            ].map(([z, height]) => (
                <path
                    className='ob-hair'
                    d={face([
                        [SIDE, -34, z],
                        [SIDE, 8, z],
                        [SIDE, 8, z + height],
                        [SIDE, -34, z + height]
                    ])}
                    key={z}
                />
            ))}
            {[14, 18, 22, 26, 30].map((z) => (
                <path
                    className='ob-vent'
                    d={line([
                        [SIDE, -10, z],
                        [SIDE, 3, z]
                    ])}
                    key={z}
                />
            ))}
            <Box
                at={[-SIDE - 2, -42, TOP]}
                className='m-yellow'
                size={[SIDE * 2 + 4, FRONT + 44, 3]}
            />
            <path className='ob-hair' d={rect(-SIDE + 3, -37, SIDE * 2 - 6, FRONT + 34, TOP + 3)} />
            <path className='ob-cable' d={cable} />
            <path className='ob-packet' d={cable} />
            <g className='m-cream' transform={`translate(${plugX} ${plugY}) rotate(150)`}>
                <path className='ob-prong' d='M-3-9v-6M3-9v-6' />
                <path className='ob-top' d='M-6-9h12v5a6 5.4 0 0 1-12 0Z' />
            </g>
            <path className='ob-cable' d={lead} />
            <path className='ob-packet' d={lead} />
            <Store />
            <Screen />
            {closed.map((drawer) => (
                <Panel drawer={drawer} key={drawer.names[0]} />
            ))}
            <Pulled drawer={lower} />
            <Pulled drawer={middle} />
            <Pulled drawer={search} hot />
        </g>
    )
}

export function DoraBase() {
    return (
        <g transform='translate(8 42)'>
            <Floor center={[8, 42]} seed='dora' />
            <Shadow cy={22} rx={96} />
        </g>
    )
}
