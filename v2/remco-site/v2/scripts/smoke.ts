import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

import { getPosts, getTopics } from '../src/core/components/blog/data/posts'

type Check = {
    path: string
    status: number
    includes?: readonly string[]
}

const PREVIEW_PORT = 4789
const READY_ATTEMPTS = 60
const remoteOrigin = process.env.SMOKE_ORIGIN?.replace(/\/$/, '')
const origin = remoteOrigin ?? `http://localhost:${PREVIEW_PORT}`

function listChecks(): Check[] {
    const posts = getPosts()
    if (posts.length === 0) throw new Error('No published posts found in content/blog')
    const links = posts.map((post) => `/blog/${post.slug}`)

    return [
        { path: '/', status: 200 },
        { path: '/about', status: 200 },
        { path: '/blog', status: 200, includes: links.map((link) => `href="${link}"`) },
        ...links.map((path) => ({ path, status: 200, includes: ['blog-prose'] })),
        ...getTopics().map((topic) => ({ path: `/blog/topics/${topic.slug}`, status: 200 })),
        { path: '/blog/this-post-does-not-exist', status: 404 },
        { path: '/rss', status: 200, includes: links },
        { path: '/sitemap.xml', status: 200, includes: links }
    ]
}

async function runCheck(check: Check) {
    const response = await fetch(`${origin}${check.path}`)
    const body = await response.text()
    if (response.status !== check.status) {
        return `${check.path}: expected ${check.status}, got ${response.status}`
    }
    const missing = (check.includes ?? []).filter((text) => !body.includes(text))
    return missing.length > 0 ? `${check.path}: missing ${missing.join(', ')}` : null
}

async function runChecks() {
    const checks = listChecks()
    const results = await Promise.all(checks.map(runCheck))
    const failures = results.filter((result) => result !== null)
    for (const failure of failures) console.error(failure)
    console.log(`${checks.length - failures.length} of ${checks.length} checks passed on ${origin}`)
    return failures.length === 0
}

async function withPreview(run: () => Promise<boolean>) {
    const server = spawn(
        'node_modules/.bin/vite',
        ['preview', '--port', String(PREVIEW_PORT), '--strictPort'],
        { stdio: ['ignore', 'ignore', 'inherit'] }
    )
    try {
        for (let attempt = 0; attempt < READY_ATTEMPTS; attempt++) {
            if (server.exitCode !== null)
                throw new Error('The preview server exited before it was ready')
            const ready = await fetch(origin).then(
                () => true,
                () => false
            )
            if (ready) return await run()
            await sleep(1000)
        }
        throw new Error(`The preview server did not start on ${origin}`)
    } finally {
        server.kill()
    }
}

const passed = await (remoteOrigin ? runChecks() : withPreview(runChecks))
process.exit(passed ? 0 : 1)
