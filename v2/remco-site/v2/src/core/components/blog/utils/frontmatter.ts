import { parse } from 'yaml'

export type Frontmatter = {
    title?: unknown
    publishedAt?: unknown
    updatedAt?: unknown
    summary?: unknown
    tags?: unknown
    topic?: unknown
    draft?: unknown
    slug?: unknown
    word?: unknown
}

// Splits a leading YAML frontmatter block from the markdown body.
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

/**
 * @name splitFrontmatter
 * @description Separates a post file into its parsed YAML frontmatter and its markdown body.
 * @example const { data, body } = splitFrontmatter(raw);
 */
export function splitFrontmatter(raw: string) {
    const match = FRONTMATTER.exec(raw)
    return {
        data: (match ? parse(match[1]) : {}) as Frontmatter,
        body: (match ? raw.slice(match[0].length) : raw).trim()
    }
}

/**
 * @name isDraft
 * @description Tells whether a post is unpublished: draft: true in its frontmatter, or a file inside a drafts folder.
 * @example if (isDraft("drafts/idea.md", data)) return null;
 */
export function isDraft(file: string, data: Frontmatter) {
    return (
        data.draft === true || file.split('/').some((segment) => segment.toLowerCase() === 'drafts')
    )
}
