import { cacheLife } from 'next/cache'

import { edgeCached } from '@/core/services/edge-cache'
import { getRecentCommits, githubHeaders } from '@/core/services/github'
import { reportUpstream, upstreamFailureLife } from '@/core/utils/upstream'
import type { CommitInfo, IsoDateTime, RepoInfo } from '@/types/semantics'

type GithubCommit = {
    commit: { message: string }
    stats?: { additions: number; deletions: number }
    files?: unknown[]
}

type GithubRepo = {
    description: string | null
    stargazers_count: number
    pushed_at: IsoDateTime
}

const commitLife = { stale: 3600, revalidate: 604800, expire: 2592000 }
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

async function loadCommit(path: string): Promise<Omit<CommitInfo, 'repo'>> {
    const { commit, files, stats } = await request<GithubCommit>(path)
    return {
        body: firstParagraph(commit.message),
        additions: stats?.additions ?? 0,
        deletions: stats?.deletions ?? 0,
        files: files?.length ?? 0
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

async function cachedCommit(path: string) {
    'use cache'
    const commit = await edgeCached(`github-${path}`, commitLife.revalidate, () =>
        loadCommit(path)
    ).catch((error) => reportUpstream('github', error))
    cacheLife(commit ? commitLife : upstreamFailureLife)
    return commit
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
 * @name getCommitInfo
 * @description Fetches the size and body of a commit plus a summary of its repository. Only answers for recent public commits, so the route cannot be used to read other repositories. Returns null for any other commit or when GitHub is unreachable.
 * @example
 * const info = await getCommitInfo("f48983fb27a145ce78ae80dcd36f86c74c2d1a23");
 */
export async function getCommitInfo(sha: string): Promise<CommitInfo | null> {
    const commits = await getRecentCommits()
    const url = commits?.find((commit) => commit.url.endsWith(`/commit/${sha}`))?.url
    if (!url) return null
    const path = new URL(url).pathname.slice(1)
    const [commit, repo] = await Promise.all([
        cachedCommit(path.replace('/commit/', '/commits/')),
        cachedRepo(path.split('/').slice(0, 2).join('/'))
    ])
    return commit && { ...commit, repo }
}
