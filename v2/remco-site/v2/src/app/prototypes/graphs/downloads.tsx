import { Cards, Lead, Readout, type Entry } from './shell'
import { useScrub } from './use-scrub'

function DownloadGraph({ entry: { project, graph } }: { entry: Entry }) {
    const bars = graph.bars
    const { picked, bind } = useScrub(bars.length)
    const peak = Math.max(...bars.map((bar) => bar.count))
    const top = bars.findIndex((bar) => bar.count === peak)
    const active = bars[picked ?? top]
    const weekly = project.badge === 'sdk'

    return (
        <div className='pt-4'>
            <div
                {...bind}
                aria-label={`Downloads of ${project.title} per ${weekly ? 'week' : 'release'}. Use the left and right arrow keys to read them.`}
                className='mx-3.5 flex h-[112px] items-end outline-none'
            >
                {bars.map((bar, index) => (
                    <span
                        className='flex h-full flex-1 items-end px-px'
                        data-on={index === (picked ?? top) ? '' : undefined}
                        key={bar.label}
                    >
                        <i
                            className='block w-full origin-bottom rounded-t-[2px] bg-foreground/22 transition-[background-color,scale] duration-150 ease-out in-data-on:bg-sky-600 dark:in-data-on:bg-sky-300 starting:scale-y-50'
                            style={{ height: `${Math.max(2, (bar.count / peak) * 100)}%` }}
                        />
                    </span>
                ))}
            </div>
            <Readout
                left={`${picked === null ? 'Most downloaded: ' : ''}${active.label.replace('v2-', '')}`}
                right={`${active.count.toLocaleString('en')} downloads`}
            />
        </div>
    )
}

export function Downloads() {
    return (
        <>
            <Lead>
                Each bar is one release, and its height is how often that release was downloaded.
                For Spoar a bar is one week on npm.
            </Lead>
            <Cards>{(entry) => <DownloadGraph entry={entry} />}</Cards>
        </>
    )
}
