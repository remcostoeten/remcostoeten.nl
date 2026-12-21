import type { RepoActivity } from '@/types/semantics'

/**
 * @name pickActivity
 * @description Picks the newest activity of each repository from a newest-first list, up to the limit.
 * @example
 * const picked = pickActivity(recentActivity, 5);
 */
export function pickActivity(activity: readonly RepoActivity[], limit: number): RepoActivity[] {
    const repos = new Set<string>()
    return activity
        .filter(({ repo }) => {
            if (repos.has(repo)) return false
            repos.add(repo)
            return true
        })
        .slice(0, limit)
}
