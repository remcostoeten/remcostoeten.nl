import * as runtime from 'react/jsx-runtime'

import { evaluate } from '@mdx-js/mdx'

import type { BlogPost } from '@/types/semantics'

import { mdxOptions } from '../utils/mdx-options'

/**
 * @name loadPostContent
 * @description Compiles a post's markdown into its MDX component. The Worker build swaps this module for post-content.vite.ts, which loads the component compiled at build time.
 * @example const Content = await loadPostContent(post);
 */
export async function loadPostContent(post: BlogPost) {
    const { default: Content } = await evaluate(post.source, { ...runtime, ...mdxOptions })
    return Content
}
