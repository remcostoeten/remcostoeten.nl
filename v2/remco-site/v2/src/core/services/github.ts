import { cacheLife } from 'next/cache'

import { edgeCached } from '@/core/services/edge-cache'
import { reportUpstream, upstreamFailureLife } from '@/core/utils/upstream'
import type {
    ContributionCalendar,
    Href,
    IsoDate,
    IsoDateTime,
    PublicCommit
} from '@/types/semantics'

type CalendarResponse = {
    data?: {
        user?: {
            contributionsCollection?: {
                contributionCalendar?: {
                    weeks: { contributionDays: { date: IsoDate; contributionCount: number }[] }[]
                }
            }
        }
    }
}

type CommitSearchResponse = {
    items?: {
        html_url: Href
        repository: { name: string; private: boolean }
        commit: { message: string; author: { date: string } }
    }[]
}

const user = 'remcostoeten'
const calendarQuery = `query { user(login: "${user}") { contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`
const contributionsLife = { stale: 300, revalidate: 3600, expire: 86400 }
const commitsLife = { stale: 300, revalidate: 900, expire: 86400 }
const commitCount = 100

/**
 * @name githubHeaders
 * @description Builds the headers for a GitHub API request. Returns null when no token is set.
 * @example
 * const headers = githubHeaders();
 */
export function githubHeaders() {
    const token = process.env.GITHUB_TOKEN
    if (!token) return null
    return {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'remcostoeten.nl'
    }
}

async function loadCalendar(init: Record<string, string>): Promise<ContributionCalendar | null> {
    const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: init,
        body: JSON.stringify({ query: calendarQuery }),
        signal: AbortSignal.timeout(5000)
    })
    if (!response.ok) throw new Error(`contributions request failed with ${response.status}`)
    const body: CalendarResponse = await response.json()
    const weeks = body.data?.user?.contributionsCollection?.contributionCalendar?.weeks
    if (!Array.isArray(weeks)) throw new Error('contributions response has no calendar weeks')
    const days = weeks.flatMap((week) => week.contributionDays)
    if (days.length === 0) return null
    return { start: days[0].date, days: days.map((day) => day.contributionCount) }
}

async function loadCommits(init: Record<string, string>): Promise<PublicCommit[] | null> {
    const query = new URLSearchParams({
        q: `author:${user} is:public`,
        sort: 'author-date',
        order: 'desc',
        per_page: String(commitCount)
    })
    const response = await fetch(`https://api.github.com/search/commits?${query}`, {
        headers: init,
        signal: AbortSignal.timeout(5000)
    })
    if (!response.ok) throw new Error(`commit search failed with ${response.status}`)
    const body: CommitSearchResponse = await response.json()
    if (!Array.isArray(body.items)) throw new Error('commit search response has no items')
    const commits = body.items
        .filter((item) => !item.repository.private)
        .map((item) => ({
            repo: item.repository.name,
            message: item.commit.message.split('\n')[0],
            date: item.commit.author.date.slice(0, 10) as IsoDate,
            committedAt: item.commit.author.date as IsoDateTime,
            url: item.html_url
        }))
    return commits.length > 0 ? commits : null
}

/**
 * @name getContributionCalendar
 * @description Fetches the last year of public GitHub contribution counts, one number per day starting on a Sunday. Cached for an hour, or one minute after a failure, which is logged. Returns null without a token or when GitHub is unreachable.
 * @example
 * const calendar = await getContributionCalendar();
 */
export async function getContributionCalendar(): Promise<ContributionCalendar | null> {
    'use cache'

    const init = githubHeaders()
    if (!init) {
        cacheLife(contributionsLife)
        return reportUpstream('github', 'GITHUB_TOKEN is not set')
    }
    const calendar = await edgeCached('github-contributions', contributionsLife.revalidate, () =>
        loadCalendar(init)
    ).catch((error) => reportUpstream('github', error))
    cacheLife(calendar ? contributionsLife : upstreamFailureLife)
    return calendar
}

/**
 * @name getRecentCommits
 * @description Fetches the latest 100 commits authored in public repositories, newest first, with only the subject line of each message. Cached for fifteen minutes, or one minute after a failure, which is logged. Returns null without a token or when GitHub is unreachable.
 * @example
 * const commits = await getRecentCommits();
 */
export async function getRecentCommits(): Promise<PublicCommit[] | null> {
    'use cache'

    const init = githubHeaders()
    if (!init) {
        cacheLife(commitsLife)
        return reportUpstream('github', 'GITHUB_TOKEN is not set')
    }
    const commits = await edgeCached('github-commits', commitsLife.revalidate, () =>
        loadCommits(init)
    ).catch((error) => reportUpstream('github', error))
    cacheLife(commits ? commitsLife : upstreamFailureLife)
    return commits
}
