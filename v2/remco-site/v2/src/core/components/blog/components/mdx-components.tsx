import Link from 'next/link'
import { isValidElement } from 'react'

import type { MDXComponents } from 'mdx/types'

import { Notice } from './notice'
import { SpotifyEnvGenerator } from './spotify-env-generator'

type HeadingProps = React.ComponentProps<'h2'>

type PreProps = React.ComponentProps<'pre'> & {
    'data-title'?: string
    'data-language'?: string
}

type VideoProps = React.ComponentProps<'video'>

type NoticeShortcutProps = {
    title?: string
    children: React.ReactNode
}

function textOf(node: React.ReactNode): string {
    if (typeof node === 'string' || typeof node === 'number') return String(node)
    if (Array.isArray(node)) return node.map(textOf).join('')
    if (isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children)
    return ''
}

function headingId(children: React.ReactNode) {
    return textOf(children)
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/&/g, '-and-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-')
}

function createHeading(Tag: 'h2' | 'h3' | 'h4') {
    function Heading({ children, ...props }: HeadingProps) {
        return (
            <Tag id={headingId(children)} {...props}>
                {children}
            </Tag>
        )
    }
    return Heading
}

function MdxLink({ href = '', children, ...props }: React.ComponentProps<'a'>) {
    if (href.startsWith('/')) {
        return (
            <Link href={href} {...props}>
                {children}
            </Link>
        )
    }
    if (href.startsWith('#')) {
        return (
            <a href={href} {...props}>
                {children}
            </a>
        )
    }
    return (
        <a href={href} rel='noopener noreferrer' target='_blank' {...props}>
            {children}
        </a>
    )
}

function MdxPre({ 'data-title': title, 'data-language': language, children, ...props }: PreProps) {
    const block = <pre {...props}>{children}</pre>
    if (!title) return block
    return (
        <figure className='blog-code'>
            <figcaption>
                <span>{title}</span>
                {language && language !== 'text' ? <span>{language}</span> : null}
            </figcaption>
            {block}
        </figure>
    )
}

function MdxImage({ alt = '', ...props }: React.ComponentProps<'img'>) {
    return <img alt={alt} decoding='async' loading='lazy' {...props} />
}

function Video({ className: _className, width, height, ...props }: VideoProps) {
    return (
        <video
            className='blog-video'
            controls
            height={height}
            playsInline
            preload='metadata'
            width={width}
            {...props}
        />
    )
}

function NoticeInfo({ title, children }: NoticeShortcutProps) {
    return (
        <Notice title={title} tone='info'>
            {children}
        </Notice>
    )
}

function NoticeWarning({ title, children }: NoticeShortcutProps) {
    return (
        <Notice title={title} tone='warning'>
            {children}
        </Notice>
    )
}

export const mdxComponents: MDXComponents = {
    h2: createHeading('h2'),
    h3: createHeading('h3'),
    h4: createHeading('h4'),
    a: MdxLink,
    pre: MdxPre,
    img: MdxImage,
    Video,
    Notice,
    NoticeInfo,
    NoticeWarning,
    SpotifyEnvGenerator
}
