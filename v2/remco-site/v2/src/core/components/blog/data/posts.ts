import type { BlogPost, BlogTopic, IsoDate, PostWord } from '@/types/semantics'

import { isDraft, splitFrontmatter } from '../utils/frontmatter'
import { readPostFiles, type PostFile } from './post-files'

type TopicSummary = {
    name: BlogTopic
    slug: string
    count: number
}

export const BLOG_TOPICS: readonly BlogTopic[] = ['Engineering', 'Guides', 'Personal']

export const BLOG_DESCRIPTION =
    "Nothing more than some random thoughts. I don't expect anyone to read these, nor care. When learning a subject, writing it down makes the subject stick way easier, and I simply enjoy it."

const GUIDE_TAGS = new Set(['guide', 'tutorial', 'how-to', 'oauth', 'oauth2', 'frontmatter', 'seo'])
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

let cache: readonly BlogPost[] | undefined

function readString(value: unknown) {
    return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function readDate(value: unknown, file: string): IsoDate | undefined {
    const text = readString(value)
    if (!text) return undefined
    if (!ISO_DATE.test(text)) throw new Error(`${file}: date "${text}" is not YYYY-MM-DD`)
    return text as IsoDate
}

function readWord(value: unknown, file: string): PostWord | undefined {
    if (value === undefined || value === null) return undefined
    const entry = (typeof value === 'object' ? value : {}) as Record<string, unknown>
    const word = readString(entry.word)
    const kind = readString(entry.kind)
    const language = readString(entry.language)
    const meaning = readString(entry.meaning)
    if (!word || !kind || !language || !meaning) {
        throw new Error(`${file}: word needs word, kind, language and meaning`)
    }
    return { word, say: readString(entry.say), kind, language, meaning }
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

function readPost({ file, raw }: PostFile): BlogPost | null {
    const { data, body: source } = splitFrontmatter(raw)
    if (isDraft(file, data) && process.env.NODE_ENV === 'production') return null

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
        source,
        word: readWord(data.word, file)
    }
}

function loadPosts(): readonly BlogPost[] {
    const posts = readPostFiles()
        .map(readPost)
        .filter((post): post is BlogPost => post !== null)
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
