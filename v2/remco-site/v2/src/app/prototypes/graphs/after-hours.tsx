import { Cards, Lead, Readout, type Entry } from './shell'
import { useScrub } from './use-scrub'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const ticks = [0, 6, 9, 12, 18, 23]

function atWork(day: number, hour: number) {
    return day < 5 && hour >= 9 && hour < 18
}

function clock(hour: number) {
    return `${String(hour % 24).padStart(2, '0')}:00`
}

function HourGraph({ entry: { project, graph } }: { entry: Entry }) {
    const { picked, bind } = useScrub(24, 7)
    const cells = graph.hours.flat()
    const total = cells.reduce((sum, count) => sum + count, 0)
    const peak = Math.max(...cells)
    const free = cells.reduce(
        (sum, count, index) => (atWork(Math.floor(index / 24), index % 24) ? sum : sum + count),
        0
    )
    const day = Math.floor((picked ?? 0) / 24)
    const hour = (picked ?? 0) % 24

    return (
        <div className='pt-4'>
            <div className='grid grid-cols-[28px_1fr] px-3.5 font-mono text-[9px] text-muted-foreground'>
                <div aria-hidden='true' className='grid grid-rows-7 items-center'>
                    {days.map((name) => (
                        <span key={name}>{name}</span>
                    ))}
                </div>
                <div
                    {...bind}
                    aria-label={`Commits to ${project.title} per weekday and hour. Use the arrow keys to read them.`}
                    className='relative grid h-[147px] grid-cols-24 grid-rows-7 outline-none'
                >
                    <i
                        aria-hidden='true'
                        className='absolute top-0 left-[37.5%] h-[71.43%] w-[37.5%] rounded-[3px] bg-foreground/5'
                    />
                    {cells.map((count, index) => {
                        const size = count === 0 ? 2 : 4 + Math.sqrt(count / peak) * 15
                        const office = atWork(Math.floor(index / 24), index % 24)
                        return (
                            <span
                                className='relative grid place-items-center'
                                key={`${days[Math.floor(index / 24)]}-${index % 24}`}
                            >
                                <i
                                    className={`aspect-square rounded-full transition-colors duration-150 ${
                                        index === picked
                                            ? 'bg-foreground'
                                            : count === 0
                                              ? 'bg-foreground/12'
                                              : office
                                                ? 'bg-foreground/30'
                                                : 'bg-orange-600/85 dark:bg-orange-400/85'
                                    }`}
                                    style={{ width: `min(${size}px, 94%)` }}
                                />
                            </span>
                        )
                    })}
                </div>
                <div aria-hidden='true' className='relative col-start-2 h-6'>
                    {ticks.map((tick) => (
                        <span
                            className='absolute top-1.5 -translate-x-1/2'
                            key={tick}
                            style={{ left: `${((tick + 0.5) / 24) * 100}%` }}
                        >
                            {String(tick).padStart(2, '0')}
                        </span>
                    ))}
                </div>
            </div>
            <Readout
                left={
                    picked === null
                        ? `${Math.round((free / total) * 100)}% of commits outside office hours`
                        : `${days[day]} ${clock(hour)} to ${clock(hour + 1)}`
                }
                right={`${(picked === null ? total : cells[picked]).toLocaleString('en')} commits`}
            />
        </div>
    )
}

export function AfterHours() {
    return (
        <>
            <Lead>
                Each dot is an hour of the week, and a bigger dot means more commits. The shaded
                block is Monday to Friday, 9:00 to 18:00.
            </Lead>
            <Cards>{(entry) => <HourGraph entry={entry} />}</Cards>
        </>
    )
}
