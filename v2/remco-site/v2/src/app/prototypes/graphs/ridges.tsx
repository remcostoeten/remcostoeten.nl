import { Badge, entries, firstWeek, Lead, Links, Stack, Total } from './shell'
import { useScrub } from './use-scrub'

const WIDTH = 612
const GAP = 62
const PEAK = 78
const TOP = 84
const HEIGHT = TOP + GAP * 3 + 34
const WEEK_MS = 7 * 86400000

const tones = [
    '[--tone:var(--color-sky-600)] dark:[--tone:var(--color-sky-300)]',
    '[--tone:var(--color-orange-600)] dark:[--tone:var(--color-orange-400)]',
    '[--tone:var(--color-violet-600)] dark:[--tone:var(--color-violet-300)]',
    '[--tone:var(--color-lime-600)] dark:[--tone:var(--color-lime-300)]'
]

const weeks = entries[0].graph.weeks.length
const step = WIDTH / (weeks - 1)
const peak = Math.max(...entries.flatMap(({ graph }) => graph.weeks))

const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })
const weekFormat = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
})

const months = Array.from({ length: weeks }, (_, week) => new Date(firstWeek + week * WEEK_MS))
    .map((date, week) => ({ week, label: monthFormat.format(date), first: date.getUTCDate() <= 7 }))
    .filter(({ first, week }) => first && week > 1 && week < weeks - 2)
    .filter((_, index) => index % 2 === 0)

function baseline(index: number) {
    return TOP + index * GAP
}

function ridge(counts: readonly number[], base: number) {
    const points = counts.map((count, week) => ({
        x: week * step,
        y: base - Math.sqrt(count / peak) * PEAK
    }))
    return points
        .map(({ x, y }, index) => {
            if (index === 0) return `M${x} ${y.toFixed(1)}`
            const before = points[index - 1]
            const middle = ((before.x + x) / 2).toFixed(1)
            return `C${middle} ${before.y.toFixed(1)} ${middle} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`
        })
        .join('')
}

function RidgeChart() {
    const { picked, bind } = useScrub(weeks)

    return (
        <div className='ps-card'>
            <i aria-hidden='true' className='ps-marks' />
            <div className='ps-card-in overflow-hidden'>
                <div
                    {...bind}
                    aria-label='Commits per week for all four projects. Use the left and right arrow keys to read single weeks.'
                    className='outline-none'
                >
                    <svg
                        aria-hidden='true'
                        className='block h-auto w-full max-sm:h-[240px]'
                        fill='none'
                        preserveAspectRatio='none'
                        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    >
                        {entries.map(({ project, graph }, index) => {
                            const line = ridge(graph.weeks, baseline(index))
                            return (
                                <g className={tones[index]} key={project.slug}>
                                    <path
                                        className='fill-(--color-project-card-inner)'
                                        d={`${line}V${baseline(index)}H0Z`}
                                    />
                                    <path
                                        className='fill-(--tone)/12'
                                        d={`${line}V${baseline(index)}H0Z`}
                                    />
                                    <path
                                        className='stroke-(--tone)'
                                        d={line}
                                        strokeWidth='1.5'
                                        vectorEffect='non-scaling-stroke'
                                    />
                                </g>
                            )
                        })}
                        {picked === null ? null : (
                            <path
                                className='stroke-foreground/50'
                                d={`M${picked * step} 0V${baseline(3)}`}
                                vectorEffect='non-scaling-stroke'
                            />
                        )}
                    </svg>
                </div>
                <div
                    aria-hidden='true'
                    className='relative -mt-7 h-7 font-mono text-[9px] text-muted-foreground'
                >
                    {months.map(({ week, label }) => (
                        <span
                            className='absolute top-1.5 -translate-x-1/2'
                            key={week}
                            style={{ left: `${(week / (weeks - 1)) * 100}%` }}
                        >
                            {label}
                        </span>
                    ))}
                </div>
                <div
                    aria-live='polite'
                    className='flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-(--color-border-subtle) px-3.5 py-2 font-mono text-[10px]/4 text-muted-foreground'
                >
                    {entries.map(({ project, data, graph }, index) => (
                        <span
                            className={`flex items-center gap-1.5 ${tones[index]}`}
                            key={project.slug}
                        >
                            <i className='size-2 rounded-full bg-(--tone)' />
                            {project.title}
                            <b className='min-w-[3ch] font-medium text-foreground tabular-nums'>
                                {(picked === null
                                    ? data.commits
                                    : graph.weeks[picked]
                                ).toLocaleString('en')}
                            </b>
                        </span>
                    ))}
                    <span className='ml-auto'>
                        {picked === null
                            ? 'commits in total'
                            : `week of ${weekFormat.format(new Date(firstWeek + picked * WEEK_MS))}`}
                    </span>
                </div>
            </div>
        </div>
    )
}

export function Ridges() {
    return (
        <>
            <Lead>The graph shows my commits per week, with one ridge per project.</Lead>
            <RidgeChart />
            <div className='mt-2 mb-12'>
                {entries.map((entry, index) => (
                    <article
                        className={`border-b border-(--color-border-subtle) py-5 ${tones[index]}`}
                        key={entry.project.slug}
                    >
                        <div className='flex items-start justify-between gap-6'>
                            <div>
                                <h3 className='flex items-center gap-2.5 font-serif text-[26px]/8 font-light tracking-[-0.01em]'>
                                    <i
                                        aria-hidden='true'
                                        className='size-2 rounded-full bg-(--tone)'
                                    />
                                    {entry.project.title}
                                    <Badge project={entry.project} />
                                </h3>
                                <p className='mt-1 max-w-[52ch] text-[13px]/5 text-pretty text-muted-foreground'>
                                    {entry.project.description}
                                </p>
                            </div>
                            <Total entry={entry} />
                        </div>
                        <div className='mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 text-xs'>
                            <Stack project={entry.project} />
                            <Links project={entry.project} />
                        </div>
                    </article>
                ))}
            </div>
        </>
    )
}
