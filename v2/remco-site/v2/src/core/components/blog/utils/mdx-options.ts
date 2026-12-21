import type { CompileOptions } from '@mdx-js/mdx'
import rehypeShiki from '@shikijs/rehype'
import remarkGfm from 'remark-gfm'
import type { ShikiTransformer } from 'shiki'

import { codeTheme, installCommands } from '../../packages/code/shiki-theme'

const LANGS = [
    'bash',
    'css',
    'dockerfile',
    'go',
    'html',
    'javascript',
    'json',
    'jsx',
    'markdown',
    'python',
    'rust',
    'shell',
    'sql',
    'tsx',
    'typescript',
    'yaml'
]

// Reads title="..." or filename="..." from a fenced code block's meta string.
const TITLE_META = /(?:title|filename)=["']([^"']+)["']/

const codeTitle: ShikiTransformer = {
    name: 'code-title',
    pre(node) {
        const raw = typeof this.options.meta?.__raw === 'string' ? this.options.meta.__raw : ''
        const title = TITLE_META.exec(raw)?.[1]
        if (title) node.properties['data-title'] = title
        node.properties['data-language'] = this.options.lang
    }
}

/**
 * @name mdxOptions
 * @description The remark and rehype plugins every blog post is compiled with, at request time under Next and at build time for the Worker.
 * @example const { default: Content } = await evaluate(source, { ...runtime, ...mdxOptions });
 */
export const mdxOptions: Pick<CompileOptions, 'remarkPlugins' | 'rehypePlugins'> = {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
        [
            rehypeShiki,
            {
                theme: codeTheme,
                langs: LANGS,
                defaultLanguage: 'text',
                fallbackLanguage: 'text',
                transformers: [codeTitle, installCommands]
            }
        ]
    ]
}
