import { cacheLife } from 'next/cache'

import { edgeCached } from '@/core/services/edge-cache'
import { reportUpstream, upstreamFailureLife } from '@/core/utils/upstream'
import type {
    ContributionCalendar,
    Href,
    IsoDate,
    IsoDateTime,
    RepoActivity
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

type Project = {
    name: string
    defaultBranchRef: {
        target: {
            history?: {
                nodes: { oid: string; message: string; authoredDate: IsoDateTime; url: Href }[]
            }
        }
    } | null
    releases: {
        nodes: {
            id: string
            tagName: string
            isDraft: boolean
            publishedAt: IsoDateTime | null
            url: Href
        }[]
    }
    issues: { nodes: { id: string; title: string; createdAt: IsoDateTime; url: Href }[] }
    pullRequests: {
        nodes: {
            id: string
            title: string
            createdAt: IsoDateTime
            url: Href
            author: { login: string } | null
        }[]
    }
}

type ProjectsResponse = {
    data?: { user?: { repositories?: { nodes: Project[] } } }
}

const user = 'remcostoeten'
const userId = 'MDQ6VXNlcjU3NjgzMzc4'
const calendarQuery = `query { user(login: "${user}") { contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`
const projectsQuery = `query { user(login: "${user}") { repositories(first: 10, privacy: PUBLIC, ownerAffiliations: OWNER, orderBy: { field: PUSHED_AT, direction: DESC }) { nodes { name defaultBranchRef { target { ... on Commit { history(first: 10, author: { id: "${userId}" }) { nodes { oid message authoredDate url } } } } } releases(first: 5, orderBy: { field: CREATED_AT, direction: DESC }) { nodes { id tagName isDraft publishedAt url } } issues(first: 5, filterBy: { createdBy: "${user}" }, orderBy: { field: CREATED_AT, direction: DESC }) { nodes { id title createdAt url } } pullRequests(first: 5, states: OPEN, orderBy: { field: CREATED_AT, direction: DESC }) { nodes { id title createdAt url author { login } } } } } } }`
const contributionsLife = { stale: 300, revalidate: 3600, expire: 86400 }
const activityLife = { stale: 300, revalidate: 900, expire: 86400 }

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
        'User-Agent': 'remcostoeten.com'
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

function projectActivity(project: Project): RepoActivity[] {
    const repo = project.name
    const commits = project.defaultBranchRef?.target.history?.nodes ?? []
    return [
        ...commits.map(({ authoredDate, message, oid, url }) => ({
            id: oid,
            kind: 'commit' as const,
            repo,
            message: message.split('\n')[0],
            happenedAt: authoredDate,
            url
        })),
        ...project.releases.nodes.flatMap(({ id, isDraft, publishedAt, tagName, url }) =>
            isDraft || !publishedAt
                ? []
                : [
                      {
                          id,
                          kind: 'release' as const,
                          repo,
                          message: tagName,
                          happenedAt: publishedAt,
                          url
                      }
                  ]
        ),
        ...project.issues.nodes.map(({ createdAt, id, title, url }) => ({
            id,
            kind: 'issue' as const,
            repo,
            message: title,
            happenedAt: createdAt,
            url
        })),
        ...project.pullRequests.nodes
            .filter(({ author }) => author?.login === user)
            .map(({ createdAt, id, title, url }) => ({
                id,
                kind: 'pull' as const,
                repo,
                message: title,
                happenedAt: createdAt,
                url
            }))
    ]
}

async function loadActivity(init: Record<string, string>): Promise<RepoActivity[] | null> {
    const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: init,
        body: JSON.stringify({ query: projectsQuery }),
        signal: AbortSignal.timeout(5000)
    })
    if (!response.ok) throw new Error(`projects request failed with ${response.status}`)
    const body: ProjectsResponse = await response.json()
    const projects = body.data?.user?.repositories?.nodes
    if (!Array.isArray(projects)) throw new Error('projects response has no repositories')
    const activity = projects
        .flatMap(projectActivity)
        .sort((a, b) => Date.parse(b.happenedAt) - Date.parse(a.happenedAt))
    return activity.length > 0 ? activity : null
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
 * @name getRecentActivity
 * @description Fetches the latest commits, releases, issues and open pull requests from the ten most recently pushed public repositories, newest first, with only the title of each. Cached for fifteen minutes, or one minute after a failure, which is logged. Returns null without a token or when GitHub is unreachable.
 * @example
 * const activity = await getRecentActivity();
 */
export async function getRecentActivity(): Promise<RepoActivity[] | null> {
    'use cache'

    const init = githubHeaders()
    if (!init) {
        cacheLife(activityLife)
        return reportUpstream('github', 'GITHUB_TOKEN is not set')
    }
    const activity = await edgeCached('github-activity', activityLife.revalidate, () =>
        loadActivity(init)
    ).catch((error) => reportUpstream('github', error))
    cacheLife(activity ? activityLife : upstreamFailureLife)
    return activity
}
