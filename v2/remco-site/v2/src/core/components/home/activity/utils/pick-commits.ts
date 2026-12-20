import type { PublicCommit } from '@/types/semantics'

const maxPerRepo = 2
const maxAge = 60 * 24 * 60 * 60 * 1000

/**
 * @name pickCommits
 * @description Picks commits from a newest-first list with at most two per repository, none more than 60 days older than the newest. When that leaves too few, the newest skipped commits fill the gap. The result stays newest first.
 * @example
 * const commits = pickCommits(recentCommits, 5);
 */
export function pickCommits(commits: readonly PublicCommit[], limit: number): PublicCommit[] {
    if (commits.length === 0) return []
    const oldest = new Date(commits[0].committedAt).getTime() - maxAge
    const counts = new Map<string, number>()
    const varied = commits.filter(({ committedAt, repo }) => {
        const count = counts.get(repo) ?? 0
        if (count >= maxPerRepo || new Date(committedAt).getTime() < oldest) return false
        counts.set(repo, count + 1)
        return true
    })
    const skipped = commits.filter((commit) => !varied.includes(commit))
    const picked = new Set([...varied, ...skipped].slice(0, limit))
    return commits.filter((commit) => picked.has(commit))
}
