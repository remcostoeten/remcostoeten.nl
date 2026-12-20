import { story, type StoryJob } from '../data/experience-data'
import { Award } from './award'
import { companyLogos } from './company-logos'
import { LinkChip } from './link-chip'
import { RolePanel, RoleTrigger } from './role-toggle'
import { TimelineTrack } from './timeline-track'

type Props = {
    job: StoryJob
    index: number
    last: boolean
}

function jobId(key: string) {
    return `job-${key}`
}

function ToggleIcon() {
    return (
        <svg
            className='size-2.5 shrink-0 transition-transform duration-300 ease-out group-aria-expanded:rotate-180'
            viewBox='0 0 10 10'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.25'
            strokeLinecap='round'
            aria-hidden='true'
        >
            <path d='M1 5 H9' />
            <path
                d='M5 1 V9'
                className='origin-center transition-transform duration-300 ease-out [transform-box:fill-box] group-aria-expanded:scale-y-0'
            />
        </svg>
    )
}

function Rail() {
    return (
        <span
            aria-hidden='true'
            className='pointer-events-none absolute top-8 bottom-0 left-[14.5px] w-px overflow-hidden'
        >
            <span className='rail absolute inset-0 text-(--color-border-subtle)' />
            <span
                data-rail-glow
                suppressHydrationWarning
                className='absolute inset-x-0 top-0 h-[144px] overflow-hidden [mask-image:linear-gradient(transparent,black,transparent)] text-foreground/85'
            >
                <span className='rail absolute inset-x-0 -inset-y-2' suppressHydrationWarning />
            </span>
        </span>
    )
}

function Job({ job, index, last }: Props) {
    const logo = companyLogos[job.key]

    return (
        <li
            id={jobId(job.key)}
            className='job group/job relative flex-1 scroll-mt-24'
            suppressHydrationWarning
        >
            {last ? null : <Rail />}
            <div className='flex items-center gap-2'>
                <div
                    suppressHydrationWarning
                    className='job-logo relative z-10 flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-(--color-card-bg) font-jetbrains_mono text-[10px] font-medium text-muted-foreground transition-colors duration-150 group-focus-within/job:border-foreground/25 group-focus-within/job:text-foreground group-hover/job:border-foreground/25 group-hover/job:text-foreground group-data-linked/job:border-foreground/40 group-data-linked/job:text-foreground'
                >
                    <span className='job-fill' aria-hidden='true' suppressHydrationWarning />
                    <svg className='job-mark relative' viewBox={logo.viewBox} aria-hidden='true'>
                        {logo.body}
                    </svg>
                    <span className='sr-only'>{job.initials}</span>
                </div>
                <h3 className='text-sm font-medium'>{job.company}</h3>
                {job.award ? <Award label={job.award} /> : null}
            </div>
            <div className='relative ml-3.5 pt-2'>
                <div className='relative pb-6 pl-6'>
                    <div className='pointer-events-none absolute -top-2 left-0 size-4.5 rounded-bl-md border-b-2 border-l-2 border-(--color-border-subtle)' />
                    <div className='ml-0.5 min-w-0 flex-1'>
                        <RoleTrigger index={index}>
                            <div className='flex items-center gap-2'>
                                <h4 className='text-sm font-medium'>{job.role}</h4>
                                <span className='flex text-muted-foreground/60 transition-colors duration-150 group-hover:text-foreground group-focus-visible:text-foreground'>
                                    <ToggleIcon />
                                </span>
                            </div>
                            <p className='text-xs text-muted-foreground'>
                                <time dateTime={String(job.from)}>{job.from}</time> -{' '}
                                {job.to === 'Present' ? (
                                    'Present'
                                ) : (
                                    <time dateTime={String(job.to)}>{job.to}</time>
                                )}{' '}
                                <span className='hidden sm:inline'> · {job.place}</span> ·{' '}
                                {job.kind}
                            </p>
                        </RoleTrigger>
                        {job.link ? (
                            <LinkChip targetId={jobId(job.link.to)} text={job.link.text} />
                        ) : null}
                        <RolePanel index={index}>
                            <div className='mt-4 ml-4'>
                                <ul className='ml-2 list-disc space-y-2 text-sm font-light text-muted-foreground'>
                                    {job.points.map((point) => (
                                        <li key={point}>{point}</li>
                                    ))}
                                </ul>
                                {job.stack ? (
                                    <div className='mt-4 flex flex-wrap gap-2'>
                                        {job.stack.map((tool) => (
                                            <span key={tool} className='skill'>
                                                {tool}
                                            </span>
                                        ))}
                                    </div>
                                ) : null}
                            </div>
                        </RolePanel>
                    </div>
                </div>
            </div>
        </li>
    )
}

export function Timeline() {
    return (
        <TimelineTrack initialOpen={story.findIndex((job) => job.current)}>
            {story.map((job, index) => (
                <Job key={job.key} job={job} index={index} last={index === story.length - 1} />
            ))}
        </TimelineTrack>
    )
}
