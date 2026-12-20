import { cacheLife } from 'next/cache'
import * as runtime from 'react/jsx-runtime'

import { evaluate } from '@mdx-js/mdx'
import rehypeShiki from '@shikijs/rehype'
import remarkGfm from 'remark-gfm'
import type { ShikiTransformer } from 'shiki'

import { codeTheme, installCommands } from '@/core/components/packages/code/shiki-theme'

import { getPost } from '../data/posts'
import { mdxComponents } from './mdx-components'

import '../styles/blog.css'

type Props = {
    slug: string
}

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

export async function PostBody({ slug }: Props) {
    'use cache'
    cacheLife('max')

    const post = getPost(slug)
    if (!post) return null

    const { default: Content } = await evaluate(post.source, {
        ...runtime,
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
    })

    return (
        <div className='ps-prose blog-prose'>
            <Content components={mdxComponents} />
        </div>
    )
}
