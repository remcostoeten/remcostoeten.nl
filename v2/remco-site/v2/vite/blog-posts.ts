import { compile } from '@mdx-js/mdx'
import type { Plugin } from 'vite'

import { isDraft, splitFrontmatter } from '../src/core/components/blog/utils/frontmatter'
import { mdxOptions } from '../src/core/components/blog/utils/mdx-options'

// Matches a post file imported without a query and captures its path below content/blog.
const POST = /\/content\/blog\/(.+\.mdx?)$/
const DRAFT_MODULE = 'export default function Draft() { return null; }'

/**
 * @name blogPosts
 * @description Vite plugin that compiles the posts under content/blog to MDX components at build time. Drafts compile to an empty component, so an unfinished draft cannot break the build.
 * @example plugins: [blogPosts(), vinext()]
 */
export function blogPosts(): Plugin {
    return {
        name: 'blog-posts',
        async transform(code, id) {
            const file = POST.exec(id)?.[1]
            if (!file) return null
            const { data, body } = splitFrontmatter(code)
            if (isDraft(file, data)) return { code: DRAFT_MODULE, map: null }
            const compiled = await compile({ value: body, path: id }, mdxOptions)
            return { code: String(compiled.value), map: null }
        }
    }
}
