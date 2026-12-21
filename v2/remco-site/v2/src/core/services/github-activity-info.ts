import { cacheLife } from 'next/cache'

import { edgeCached } from '@/core/services/edge-cache'
import { getRecentActivity, githubHeaders } from '@/core/services/github'
import { reportUpstream, upstreamFailureLife } from '@/core/utils/upstream'
import type { ActivityInfo, IsoDateTime, RepoActivity, RepoInfo } from '@/types/semantics'

type GithubCommit = {
    commit: { message: string }
    stats?: { additions: number; deletions: number }
    files?: unknown[]
}

type GithubDetails = {
    data?: {
        node?: {
            text?: string
            additions?: number
            deletions?: number
            changedFiles?: number
        } | null
    }
}

type GithubRepo = {
    description: string | null
    stargazers_count: number
    pushed_at: IsoDateTime
}

const detailsQuery = `query ($id: ID!) { node(id: $id) { ... on Issue { text: body } ... on PullRequest { text: body additions deletions changedFiles } } }`
const detailsLife = { stale: 3600, revalidate: 604800, expire: 2592000 }
const repoLife = { stale: 600, revalidate: 3600, expire: 86400 }
const maxLanguages = 3
const minLanguageShare = 0.05
const maxBodyLength = 240
// Matches a Git trailer such as "Signed-off-by: name".
const trailerPattern = /^[A-Z][\w-]*-[\w-]+: /

async function request<T>(path: string): Promise<T> {
    const headers = githubHeaders()
    if (!headers) throw new Error('GITHUB_TOKEN is not set')
    const response = await fetch(`https://api.github.com/repos/${path}`, {
        headers,
        signal: AbortSignal.timeout(5000)
    })
    if (!response.ok) throw new Error(`${path} failed with ${response.status}`)
    return response.json()
}

function firstParagraph(message: string) {
    const [subject] = message.split('\n')
    const paragraph = message
        .split('\n')
        .slice(1)
        .join('\n')
        .split(/\n\s*\n/)
        .map((block) =>
            block
                .split('\n')
                .map((line) => line.replace(/^\s*([*-]|#+)\s+/, '').trim())
                .filter((line) => line && !trailerPattern.test(line) && !/^-+$/.test(line))
                .join(' ')
        )
        .find((block) => block && !subject.includes(block))
    if (!paragraph) return null
    if (paragraph.length <= maxBodyLength) return paragraph
    return `${paragraph.slice(0, maxBodyLength).replace(/\s+\S*$/, '')}…`
}

async function loadCommit(path: string): Promise<Omit<ActivityInfo, 'repo'>> {
    const { commit, files, stats } = await request<GithubCommit>(path)
    return {
        body: firstParagraph(commit.message),
        changes: {
            additions: stats?.additions ?? 0,
            deletions: stats?.deletions ?? 0,
            files: files?.length ?? 0
        }
    }
}

async function loadDetails(id: string, title: string): Promise<Omit<ActivityInfo, 'repo'>> {
    const headers = githubHeaders()
    if (!headers) throw new Error('GITHUB_TOKEN is not set')
    const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers,
        body: JSON.stringify({ query: detailsQuery, variables: { id } }),
        signal: AbortSignal.timeout(5000)
    })
    if (!response.ok) throw new Error(`details request failed with ${response.status}`)
    const body: GithubDetails = await response.json()
    const node = body.data?.node
    if (!node) throw new Error(`details response has no node ${id}`)
    return {
        body: firstParagraph(`${title}\n\n${(node.text ?? '').replaceAll('\r', '')}`),
        changes:
            node.additions === undefined
                ? null
                : {
                      additions: node.additions,
                      deletions: node.deletions ?? 0,
                      files: node.changedFiles ?? 0
                  }
    }
}

async function loadRepo(path: string): Promise<RepoInfo> {
    const [repo, bytes] = await Promise.all([
        request<GithubRepo>(path),
        request<Record<string, number>>(`${path}/languages`)
    ])
    const total = Object.values(bytes).reduce((sum, count) => sum + count, 0)
    return {
        description: repo.description?.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? repo.description,
        stars: repo.stargazers_count,
        pushedAt: repo.pushed_at,
        languages: Object.entries(bytes)
            .map(([name, count]) => ({ name, share: count / total }))
            .filter(({ share }) => share >= minLanguageShare)
            .slice(0, maxLanguages)
    }
}

async function cachedDetails({ id, kind, message, url }: RepoActivity) {
    'use cache'
    const path = new URL(url).pathname.slice(1).replace('/commit/', '/commits/')
    const details = await edgeCached(`github-details-${id}`, detailsLife.revalidate, () =>
        kind === 'commit' ? loadCommit(path) : loadDetails(id, message)
    ).catch((error) => reportUpstream('github', error))
    cacheLife(details ? detailsLife : upstreamFailureLife)
    return details
}

async function cachedRepo(path: string) {
    'use cache'
    const repo = await edgeCached(`github-${path}`, repoLife.revalidate, () =>
        loadRepo(path)
    ).catch((error) => reportUpstream('github', error))
    cacheLife(repo ? repoLife : upstreamFailureLife)
    return repo
}

/**
 * @name getActivityInfo
 * @description Fetches the description and size of an activity plus a summary of its repository. Only answers for recent public activity, so the route cannot be used to read other repositories. Returns null for any other id or when GitHub is unreachable.
 * @example
 * const info = await getActivityInfo("f48983fb27a145ce78ae80dcd36f86c74c2d1a23");
 */
export async function getActivityInfo(id: string): Promise<ActivityInfo | null> {
    const recent = await getRecentActivity()
    const activity = recent?.find((item) => item.id === id)
    if (!activity) return null
    const [details, repo] = await Promise.all([
        cachedDetails(activity),
        cachedRepo(new URL(activity.url).pathname.split('/').slice(1, 3).join('/'))
    ])
    return details && { ...details, repo }
}
