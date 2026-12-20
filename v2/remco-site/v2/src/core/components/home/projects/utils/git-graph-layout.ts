type PullRequest = {
    number: number
    title: string
    opened: string
    merged: string
    additions: number
    commits: readonly string[]
}

type ReleaseTag = {
    name: string
    at: string
}

type GraphSource = {
    pulls: readonly PullRequest[]
    direct: readonly string[]
    tags: readonly ReleaseTag[]
}

export type Point = { x: number; y: number }

export type BranchKind = 'feat' | 'fix' | 'other'

export type Branch = {
    kind: BranchKind
    number: number
    title: string
    date: string
    additions: number
    path: string
    commits: readonly Point[]
    merge: Point
}

type ReleaseMark = { x: number; label: string | null }

export type GitGraph = {
    height: number
    trunk: number
    branches: readonly Branch[]
    direct: readonly number[]
    releases: readonly ReleaseMark[]
}

export const GRAPH_WIDTH = 612

const STEP = 15
const DIRECT_STEP = 5
const END_PADDING = 26
const TOP_PADDING = 22
const FOOT = 40
const MAX_LANES = 5
const LANE = 24
const LABEL_GAP = 62
const RELEASE_WINDOW_MS = 30 * 60 * 1000

type Event = {
    at: number
    kind: 'commit' | 'merge' | 'direct' | 'release'
    pull?: PullRequest
    label?: string
}

type Span = {
    pull: PullRequest
    start: number
    end: number
    commits: number[]
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC'
})

function branchKind(title: string): BranchKind {
    if (/^feat\b/i.test(title)) return 'feat'
    return /^(fix|perf)\b/i.test(title) ? 'fix' : 'other'
}

function releaseLabel(name: string) {
    const version = /\d+\.\d+\.\d+.*$/.exec(name)?.[0] ?? name
    return version.replace(/^0\.1\.0-/, '')
}

function releaseEvents(tags: readonly ReleaseTag[]) {
    const sorted = tags
        .map((tag): Event => ({
            at: Date.parse(tag.at),
            kind: 'release',
            label: releaseLabel(tag.name)
        }))
        .toSorted((a, b) => b.at - a.at)
    return sorted.filter(
        (event, index) => index === 0 || sorted[index - 1].at - event.at > RELEASE_WINDOW_MS
    )
}

function pullEvents(pull: PullRequest) {
    const merged = Date.parse(pull.merged)
    const commits = pull.commits.map((date): Event => ({
        at: Math.min(Date.parse(date), merged - 1),
        kind: 'commit',
        pull
    }))
    return [...commits, { at: merged, kind: 'merge', pull } satisfies Event]
}

function collectSpans(events: readonly Event[]) {
    const spans = new Map<number, Span>()
    events.forEach(({ kind, pull }, column) => {
        if (!pull) return
        const span = spans.get(pull.number) ?? { pull, start: column - 1, end: -1, commits: [] }
        if (kind === 'commit') span.commits.push(column)
        else span.end = column
        spans.set(pull.number, span)
    })
    return [...spans.values()].filter((span) => span.end >= 0)
}

function assignLanes(spans: readonly Span[]) {
    const lanes: Span[][] = []
    const placed = spans
        .toSorted((a, b) => a.end - a.start - (b.end - b.start))
        .map((span) => {
            const free = lanes.findIndex((lane) =>
                lane.every((other) => span.start >= other.end || span.end <= other.start)
            )
            const lane = free === -1 ? lanes.length : free
            ;(lanes[lane] ??= []).push(span)
            return { span, lane: Math.min(lane, MAX_LANES - 1) }
        })
    return placed.toReversed()
}

function branchPath(from: number, to: number, y: number, trunk: number) {
    const reach = Math.min(STEP, (to - from) / 2)
    const bend = reach * 0.6
    return [
        `M${from} ${trunk}`,
        `C${from + bend} ${trunk} ${from + reach - bend} ${y} ${from + reach} ${y}`,
        `H${to - reach}`,
        `C${to - reach + bend} ${y} ${to - bend} ${trunk} ${to} ${trunk}`
    ].join('')
}

function columnPositions(events: readonly Event[]) {
    const positions = [0]
    for (let index = 1; index < events.length; index += 1) {
        const tight = events[index].kind === 'direct' && events[index - 1].kind === 'direct'
        positions.push(positions[index - 1] + (tight ? DIRECT_STEP : STEP))
    }
    const shift = GRAPH_WIDTH - END_PADDING - positions[positions.length - 1]
    return positions.map((position) => position + shift)
}

/**
 * @name layoutGraph
 * @description Places the latest merged pull requests, direct commits and releases of a repository
 * in order, newest on the right. Branches that were open at the same time get their own lane.
 * @example const graph = layoutGraph({ pulls, direct, tags });
 */
export function layoutGraph({ pulls, direct, tags }: GraphSource): GitGraph {
    const oldest = Math.min(...pulls.map((pull) => Date.parse(pull.merged)))
    const events = [
        ...pulls.flatMap(pullEvents),
        ...direct.map((date): Event => ({ at: Date.parse(date), kind: 'direct' })),
        ...releaseEvents(tags)
    ]
        .filter((event) => event.at >= oldest)
        .toSorted((a, b) => a.at - b.at)
    const columns = columnPositions(events)
    const lanes = assignLanes(collectSpans(events).filter((span) => columns[span.end] > 0))
    const highest = Math.max(...lanes.map(({ lane }) => lane))
    const trunk = TOP_PADDING + (highest + 1) * LANE

    const branches = lanes.map(({ span, lane }): Branch => {
        const y = trunk - (lane + 1) * LANE
        const from = columns[Math.max(0, span.start)]
        const to = columns[span.end]
        return {
            kind: branchKind(span.pull.title),
            number: span.pull.number,
            title: span.pull.title,
            date: dateFormat.format(new Date(span.pull.merged)),
            additions: span.pull.additions,
            path: branchPath(from, to, y, trunk),
            commits: span.commits.map((column) => ({ x: columns[column], y })),
            merge: { x: to, y: trunk }
        }
    })

    let labelEdge = Infinity
    const releases = events
        .map((event, column) => ({ event, x: columns[column] }))
        .filter(({ event, x }) => event.kind === 'release' && x > 0)
        .toReversed()
        .map(({ event, x }): ReleaseMark => {
            const fits = x <= labelEdge - LABEL_GAP && x > LABEL_GAP
            if (fits) labelEdge = x
            return { x, label: fits ? (event.label ?? null) : null }
        })

    return {
        height: trunk + FOOT,
        trunk,
        branches,
        releases,
        direct: events
            .map((event, column) => (event.kind === 'direct' ? columns[column] : -1))
            .filter((x) => x > 0)
    }
}
