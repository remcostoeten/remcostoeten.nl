import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

type Asset = { name: string; download_count: number }

type Release = {
    tag_name: string
    published_at: string
    draft: boolean
    assets: Asset[]
}

type Commit = { commit: { committedDate: string } }

type Pull = {
    number: number
    title: string
    createdAt: string
    mergedAt: string
    updatedAt: string
    additions: number
    commits: { nodes: Commit[] }
}

type MainCommit = {
    committedDate: string
    associatedPullRequests: { totalCount: number }
}

type Repository = {
    createdAt: string
    merged: { totalCount: number }
    pullRequests: { nodes: Pull[] }
    defaultBranchRef: { target: { history: { totalCount: number; nodes: MainCommit[] } } }
}

type GraphResponse = { data: { repository: Repository } }

type Source = { slug: string; repo: string; packages?: readonly string[] }

const sources: readonly Source[] = [
    { slug: 'skriuw', repo: 'skriuw' },
    { slug: 'dora', repo: 'dora' },
    { slug: 'spoar', repo: 'analytics', packages: ['@spoar/sdk', '@spoar/client'] },
    { slug: 'kiekje', repo: 'kiekje' },
    { slug: 'kuizer', repo: 'kuizer' }
]

const output = new URL(
    '../src/core/components/home/projects/data/project-stats.json',
    import.meta.url
)
const today = new Date().toISOString().slice(0, 10)
const minLanguageShare = 0.005
const maxLanguages = 8

// Installers and Linux archives, without the .app.tar.gz files that only the updater fetches.
const installer = /(?<!\.app)\.(appimage|deb|rpm|dmg|exe|msi|flatpak|tar\.gz)$/i

const query = `query ($repo: String!) {
  repository(owner: "remcostoeten", name: $repo) {
    createdAt
    merged: pullRequests(states: MERGED) { totalCount }
    pullRequests(states: MERGED, first: 40, orderBy: { field: UPDATED_AT, direction: DESC }) {
      nodes {
        number title createdAt mergedAt updatedAt additions
        commits(last: 6) { nodes { commit { committedDate } } }
      }
    }
    defaultBranchRef {
      target {
        ... on Commit {
          history(first: 100) {
            totalCount
            nodes { committedDate associatedPullRequests(first: 1) { totalCount } }
          }
        }
      }
    }
  }
}`

function gh(args: readonly string[]) {
    return execFileSync('gh', ['api', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
}

async function npmDownloads(name: string, since: string) {
    const response = await fetch(`https://api.npmjs.org/downloads/point/${since}:${today}/${name}`)
    if (!response.ok) throw new Error(`npm returned ${response.status} for ${name}`)
    const body: { downloads: number } = await response.json()
    return body.downloads
}

async function readProject({ slug, repo, packages }: Source) {
    const graph: GraphResponse = JSON.parse(
        gh(['graphql', '-f', `query=${query}`, '-f', `repo=${repo}`])
    )
    const pages: Release[][] = JSON.parse(
        gh(['--paginate', '--slurp', `repos/remcostoeten/${repo}/releases?per_page=100`])
    )
    const bytes: Record<string, number> = JSON.parse(gh([`repos/remcostoeten/${repo}/languages`]))
    const total = Object.values(bytes).reduce((sum, count) => sum + count, 0)
    const languages = Object.entries(bytes)
        .filter(([, count]) => count / total >= minLanguageShare)
        .toSorted(([, a], [, b]) => b - a)
        .slice(0, maxLanguages)
        .map(([name]) => name)
    const { repository } = graph.data
    const { history } = repository.defaultBranchRef.target
    const releases = pages.flat().filter((release) => !release.draft)
    const pulls = repository.pullRequests.nodes
    const complete = [
        pulls.map((pull) => pull.updatedAt).toSorted()[0],
        history.nodes[history.nodes.length - 1].committedDate
    ].toSorted()[1]
    const since = repository.createdAt.slice(0, 10)
    const counts = packages
        ? await Promise.all(packages.map((name) => npmDownloads(name, since)))
        : releases
              .flatMap((release) => release.assets)
              .filter((asset) => installer.test(asset.name))
              .map((asset) => asset.download_count)

    return {
        slug,
        repo,
        since,
        downloads: counts.reduce((sum, count) => sum + count, 0),
        commits: history.totalCount,
        merged: repository.merged.totalCount,
        releases: releases.length,
        languages,
        pulls: pulls
            .filter((pull) => pull.mergedAt >= complete)
            .map((pull) => ({
                number: pull.number,
                title: pull.title,
                opened: pull.createdAt,
                merged: pull.mergedAt,
                additions: pull.additions,
                commits: pull.commits.nodes.map((node) => node.commit.committedDate)
            })),
        direct: history.nodes
            .filter(
                (node) =>
                    node.associatedPullRequests.totalCount === 0 && node.committedDate >= complete
            )
            .map((node) => node.committedDate),
        tags: releases
            .slice(0, 30)
            .map((release) => ({ name: release.tag_name, at: release.published_at }))
    }
}

const projects = await Promise.all(sources.map(readProject))
writeFileSync(output, `${JSON.stringify({ syncedAt: today, projects }, null, 2)}\n`)
for (const project of projects)
    console.log(project.slug, project.downloads, project.commits, project.merged, project.releases)
