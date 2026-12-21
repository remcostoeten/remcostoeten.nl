import { Suspense } from 'react'

import { tracks } from '@/core/components/home/intro/data/tracks'
import { RevealSection } from '@/core/components/ui/reveal-section'
import { getContributionCalendar, getRecentActivity } from '@/core/services/github'
import { getListening } from '@/core/services/spotify'
import type { ContributionCalendar } from '@/types/semantics'

import { contributionDate, formatContributionMonth } from '../utils/contributions'
import { pickActivity } from '../utils/pick-activity'
import { pairSoundtrack } from '../utils/soundtrack'
import { ContributionCard } from './contribution-card'
import { ListeningCard } from './listening-card'
import { Soundtrack } from './soundtrack'

import '../styles/activity.css'

const unlabeledTrailingWeeks = 2
const fallbackStart = '2026-01-04'
const emptyDays: readonly number[] = Array.from({ length: 53 * 7 }, () => 0)

type Props = {
    calendar: ContributionCalendar
}

function Contributions({ calendar }: Props) {
    const { start, days } = calendar
    const weeks = Math.ceil(days.length / 7)
    const total = days.reduce((sum, count) => sum + count, 0).toLocaleString('en')
    const first = formatContributionMonth(contributionDate(start, 0), true)
    const last = formatContributionMonth(contributionDate(start, days.length - 1), true)
    const monthLabels = Array.from({ length: weeks - unlabeledTrailingWeeks }, (_, week) =>
        contributionDate(start, week * 7)
    )
        .map((date, week) => ({ date, week }))
        .filter(({ date }) => date.getUTCDate() <= 7)

    return (
        <article className='group ps-card'>
            <i className='ps-marks' aria-hidden='true' />
            <ContributionCard
                days={days}
                start={start}
                label={`GitHub contributions from ${first} to ${last}, ${total} in total. Use the arrow keys to read single days.`}
                weeks={weeks}
                months={
                    <div className='ac-months' aria-hidden='true'>
                        {monthLabels.map(({ date, week }) => (
                            <span
                                key={week}
                                style={{ left: `calc(${week} * (100% + 2px) / ${weeks})` }}
                            >
                                {formatContributionMonth(date)}
                            </span>
                        ))}
                    </div>
                }
                legend={
                    <div className='ac-legend'>
                        <span>
                            <b>{total}</b> contributions · {first} - {last}
                        </span>
                        <span className='ac-scale' aria-hidden='true'>
                            Less
                            <i data-l='0' />
                            <i data-l='1' />
                            <i data-l='2' />
                            <i data-l='3' />
                            <i data-l='4' />
                            More
                        </span>
                    </div>
                }
            />
        </article>
    )
}

type PlaceholderProps = {
    label: string
    note?: string
}

function ContributionsPlaceholder({ label, note }: PlaceholderProps) {
    return (
        <article className='group ps-card'>
            <i className='ps-marks' aria-hidden='true' />
            {note && <p className='sr-only'>{note}</p>}
            <div inert>
                <ContributionCard
                    days={emptyDays}
                    start={fallbackStart}
                    label={label}
                    weeks={53}
                    months={<div className='ac-months' />}
                    legend={
                        <div className='ac-legend'>
                            <span>{note ?? '\u00a0'}</span>
                        </div>
                    }
                />
            </div>
        </article>
    )
}

async function GitHubContributions() {
    const calendar = await getContributionCalendar()
    if (calendar) return <Contributions calendar={calendar} />
    return (
        <ContributionsPlaceholder
            label='GitHub contributions'
            note='GitHub contributions are unavailable right now.'
        />
    )
}

function SoundtrackFallback() {
    return (
        <article className='group ps-card mt-3' inert>
            <i className='ps-marks' aria-hidden='true' />
            <div className='ps-card-in h-[251px] sm:h-[142px]' />
        </article>
    )
}

async function Listening() {
    const [activity, listening] = await Promise.all([getRecentActivity(), getListening(7)])
    const recentTracks = listening?.tracks ?? []
    const entries = pairSoundtrack(pickActivity(activity ?? [], 5), recentTracks)

    if (entries.length > 0) return <Soundtrack entries={entries} />
    return (
        <ListeningCard
            playing={listening?.playing ?? false}
            recent={listening !== null}
            tracks={recentTracks.length > 0 ? recentTracks : tracks}
        />
    )
}

export function Activity() {
    return (
        <RevealSection className='ps-sec' id='activity'>
            <header className='ps-head'>
                <h2>Activity</h2>
                <span className='ps-meta'>GitHub and Spotify</span>
            </header>
            <div className='ps-body'>
                <Suspense
                    fallback={<ContributionsPlaceholder label='Loading GitHub contributions' />}
                >
                    <GitHubContributions />
                </Suspense>
                <Suspense fallback={<SoundtrackFallback />}>
                    <Listening />
                </Suspense>
            </div>
        </RevealSection>
    )
}
