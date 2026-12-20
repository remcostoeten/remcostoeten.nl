import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { parse } from 'yaml'

import type { BlogPost, BlogTopic, IsoDate } from '@/types/semantics'

type Frontmatter = {
    title?: unknown
    publishedAt?: unknown
    updatedAt?: unknown
    summary?: unknown
    tags?: unknown
    topic?: unknown
    draft?: unknown
    slug?: unknown
}

type TopicSummary = {
    name: BlogTopic
    slug: string
    count: number
}

export const BLOG_TOPICS: readonly BlogTopic[] = ['Engineering', 'Guides', 'Personal']

export const BLOG_DESCRIPTION =
    "Nothing more than some random thoughts. I don't expect anyone to read these, nor care. When learning a subject, writing it down makes the subject stick way easier, and I simply enjoy it."

const POSTS_DIR = path.join(process.cwd(), 'content', 'blog')
const GUIDE_TAGS = new Set(['guide', 'tutorial', 'how-to', 'oauth', 'oauth2', 'frontmatter', 'seo'])
// Splits a leading YAML frontmatter block from the markdown body.
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

let cache: readonly BlogPost[] | undefined

function listFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) return listFiles(full)
        return /\.mdx?$/.test(entry.name) ? [full] : []
    })
}

function readString(value: unknown) {
    return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function readDate(value: unknown, file: string): IsoDate | undefined {
    const text = readString(value)
    if (!text) return undefined
    if (!ISO_DATE.test(text)) throw new Error(`${file}: date "${text}" is not YYYY-MM-DD`)
    return text as IsoDate
}

function readTopic(file: string, value: unknown, tags: readonly string[]): BlogTopic {
    const explicit = BLOG_TOPICS.find(
        (topic) => topic.toLowerCase() === readString(value)?.toLowerCase()
    )
    if (explicit) return explicit
    if (file.split('/').some((segment) => segment.toLowerCase() === 'yappin')) return 'Personal'
    if (tags.some((tag) => GUIDE_TAGS.has(tag.toLowerCase()))) return 'Guides'
    return 'Engineering'
}

function readPost(fullPath: string): BlogPost | null {
    const file = path.relative(POSTS_DIR, fullPath).split(path.sep).join('/')
    const raw = readFileSync(fullPath, 'utf8')
    const match = FRONTMATTER.exec(raw)
    const data = (match ? parse(match[1]) : {}) as Frontmatter
    const source = (match ? raw.slice(match[0].length) : raw).trim()
    const inDrafts = file.split('/').some((segment) => segment.toLowerCase() === 'drafts')
    if (data.draft === true || inDrafts) return null

    const title = readString(data.title)
    const publishedAt = readDate(data.publishedAt, file)
    if (!title || !publishedAt) throw new Error(`${file}: title and publishedAt are required`)

    const tags = Array.isArray(data.tags) ? data.tags.filter((tag) => typeof tag === 'string') : []
    const updatedAt = readDate(data.updatedAt, file)

    return {
        slug: readString(data.slug) ?? file.replace(/\.mdx?$/, ''),
        file,
        title,
        summary: readString(data.summary) ?? '',
        publishedAt,
        updatedAt: updatedAt && updatedAt > publishedAt ? updatedAt : undefined,
        tags,
        topic: readTopic(file, data.topic, tags),
        readMinutes: Math.max(1, Math.ceil(source.split(/\s+/).length / 200)),
        source
    }
}

function loadPosts(): readonly BlogPost[] {
    let files: string[]
    try {
        files = listFiles(POSTS_DIR)
    } catch {
        return []
    }
    const posts = files.map(readPost).filter((post): post is BlogPost => post !== null)
    return posts.toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

/**
 * @name getPosts
 * @description Returns every published file post, newest first. Drafts (draft: true or the drafts folder) are left out.
 * @example const posts = getPosts();
 */
export function getPosts() {
    cache ??= loadPosts()
    return cache
}

/**
 * @name getPost
 * @description Finds a published post by its URL slug, which may contain slashes.
 * @example const post = getPost("engineering/draft-system-implementation");
 */
export function getPost(slug: string) {
    return getPosts().find((post) => post.slug === slug)
}

/**
 * @name getAdjacentPosts
 * @description Returns the older and newer published neighbours of a post.
 * @example const { older, newer } = getAdjacentPosts("gh-select");
 */
export function getAdjacentPosts(slug: string) {
    const posts = getPosts()
    const index = posts.findIndex((post) => post.slug === slug)
    return {
        older: index === -1 ? undefined : posts[index + 1],
        newer: index > 0 ? posts[index - 1] : undefined
    }
}

/**
 * @name topicSlug
 * @description Turns a topic name into its URL segment.
 * @example topicSlug("Guides")
 */
export function topicSlug(topic: BlogTopic) {
    return topic.toLowerCase()
}

/**
 * @name getTopics
 * @description Lists the topics that have at least one published post, with post counts.
 * @example const topics = getTopics();
 */
export function getTopics(): TopicSummary[] {
    const posts = getPosts()
    return BLOG_TOPICS.map((name) => ({
        name,
        slug: topicSlug(name),
        count: posts.filter((post) => post.topic === name).length
    })).filter((topic) => topic.count > 0)
}

/**
 * @name getTopic
 * @description Resolves a topic URL segment to its name and published posts.
 * @example const archive = getTopic("personal");
 */
export function getTopic(slug: string) {
    const name = BLOG_TOPICS.find((topic) => topicSlug(topic) === slug.toLowerCase())
    if (!name) return undefined
    const posts = getPosts().filter((post) => post.topic === name)
    return posts.length > 0 ? { name, posts } : undefined
}

/**
 * @name formatPostDate
 * @description Formats a YYYY-MM-DD date as a readable English date in UTC.
 * @example formatPostDate("2026-10-03")
 */
export function formatPostDate(date: IsoDate) {
    return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    })
}
