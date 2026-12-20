import { Cards, Lead, type Entry } from './shell'

const ROWS = 7
const ROW = 30
const TRUNK = 20
const LANE = 14
const GUTTER = 72

const dateFormat = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC'
})

const tones = {
    feat: '[--tone:var(--color-sky-600)] dark:[--tone:var(--color-sky-300)]',
    fix: '[--tone:var(--color-orange-600)] dark:[--tone:var(--color-orange-400)]',
    other: '[--tone:var(--muted-foreground)]'
}

function parseTitle(title: string) {
    const match = /^(\w+)(?:\(([^)]+)\))?!?:\s*(.+)$/.exec(title)
    const type = match?.[1] ?? ''
    const tone = type === 'feat' ? tones.feat : /^(fix|perf)$/.test(type) ? tones.fix : tones.other
    return { tone, scope: match?.[2] ?? type, text: match?.[3] ?? title }
}

function layoutRows({ data }: Entry) {
    const tags = data.tags.map((tag) => ({ ...tag, time: Date.parse(tag.at) }))
    const pulls = data.pulls
        .toSorted((a, b) => b.merged.localeCompare(a.merged))
        .slice(0, ROWS)
        .map((pull, row, all) => {
            const merged = Date.parse(pull.merged)
            const newer = row === 0 ? Infinity : Date.parse(all[row - 1].merged)
            const overlap = all.findIndex(
                (other, index) => index > row && other.merged < pull.opened
            )
            const end = overlap === -1 ? ROWS : overlap
            const release = tags.find((tag) => tag.time >= merged && tag.time < newer)
            return {
                ...pull,
                row,
                end,
                release: release?.name.replace(/^.*?(?=\d+\.\d+\.\d+)/, '')
            }
        })
    const lanes: { row: number; end: number }[][] = []
    const laneOf = new Map<number, number>()
    for (const pull of pulls.toSorted((a, b) => a.end - a.row - (b.end - b.row))) {
        const free = lanes.findIndex((lane) =>
            lane.every((other) => pull.row >= other.end || pull.end <= other.row)
        )
        const lane = free === -1 ? lanes.length : free
        ;(lanes[lane] ??= []).push(pull)
        laneOf.set(pull.number, Math.min(lane, 2))
    }
    return pulls.map((pull) => ({ ...pull, lane: laneOf.get(pull.number) ?? 0 }))
}

function LogGraph({ entry }: { entry: Entry }) {
    const rows = layoutRows(entry)
    const height = ROWS * ROW
    return (
        <div className='relative mt-4 border-y border-(--color-border-subtle)'>
            <svg
                aria-hidden='true'
                className='pointer-events-none absolute inset-y-0 left-0 mask-[linear-gradient(#000_80%,transparent)]'
                fill='none'
                height={height}
                viewBox={`0 0 ${GUTTER} ${height}`}
                width={GUTTER}
            >
                <path
                    className='stroke-foreground/45'
                    d={`M${TRUNK} 0V${height}`}
                    strokeWidth='1.5'
                />
                {rows.toReversed().map((pull) => {
                    const x = TRUNK + (pull.lane + 1) * LANE
                    const top = pull.row * ROW
                    const node = pull.row * ROW + ROW / 2
                    const bottom = pull.end * ROW
                    return (
                        <g className={parseTitle(pull.title).tone} key={pull.number}>
                            <path
                                className='stroke-(--tone)/80'
                                d={`M${TRUNK} ${top}C${TRUNK} ${node - 5} ${x} ${node - 8} ${x} ${node}V${bottom - 12}C${x} ${bottom - 4} ${TRUNK} ${bottom - 7} ${TRUNK} ${bottom}`}
                                strokeWidth='1.5'
                            />
                            <circle
                                className='fill-(--color-project-card-inner) stroke-(--tone)'
                                cx={x}
                                cy={node}
                                r='3.25'
                                strokeWidth='1.5'
                            />
                        </g>
                    )
                })}
            </svg>
            <ol>
                {rows.map((pull) => {
                    const { tone, scope, text } = parseTitle(pull.title)
                    return (
                        <li key={pull.number}>
                            <a
                                className={`flex h-[30px] items-center gap-2.5 pr-3.5 pl-[72px] text-[12px] text-muted-foreground transition-colors duration-150 outline-none hover:bg-foreground/4 hover:text-foreground focus-visible:bg-foreground/4 focus-visible:text-foreground ${tone}`}
                                href={`https://github.com/remcostoeten/${entry.data.repo}/pull/${pull.number}`}
                                rel='noopener'
                                target='_blank'
                            >
                                <span className='w-[84px] shrink-0 truncate font-mono text-[10px] text-(--tone) max-sm:hidden'>
                                    {scope}
                                </span>
                                <span className='min-w-0 flex-1 truncate'>{text}</span>
                                {pull.release ? (
                                    <span className='shrink-0 rounded-[3px] bg-foreground/10 px-1.5 font-mono text-[9px]/4 text-foreground'>
                                        {pull.release}
                                    </span>
                                ) : null}
                                <span className='w-10 shrink-0 text-right font-mono text-[10px] tabular-nums'>
                                    {dateFormat.format(new Date(pull.merged))}
                                </span>
                            </a>
                        </li>
                    )
                })}
            </ol>
        </div>
    )
}

export function Log() {
    return (
        <>
            <Lead>These are the last changes I merged into each of them.</Lead>
            <Cards>{(entry) => <LogGraph entry={entry} />}</Cards>
        </>
    )
}
