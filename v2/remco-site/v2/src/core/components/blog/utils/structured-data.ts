import { site } from '@/core/configs/site-config'
import type { BlogPost } from '@/types/semantics'

/**
 * @name postImagePath
 * @description The path of the Open Graph card for a post.
 * @example postImagePath("semantic-types-are-awesome") // "/blog/opengraph-image/semantic-types-are-awesome"
 */
export function postImagePath(slug: string): `/${string}` {
    return `/blog/opengraph-image/${slug}`
}

/**
 * @name blogPostingJsonLd
 * @description Serialises the BlogPosting schema for a post, escaped for inline script use.
 * @example <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: blogPostingJsonLd(post) }} />
 */
export function blogPostingJsonLd(post: BlogPost) {
    const url = new URL(`/blog/${post.slug}`, site.url).toString()
    const author = { '@type': 'Person', name: site.name, url: site.url }
    const data = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.summary || undefined,
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        image: new URL(postImagePath(post.slug), site.url).toString(),
        datePublished: post.publishedAt,
        dateModified: post.updatedAt ?? post.publishedAt,
        inLanguage: 'en',
        articleSection: post.topic,
        keywords: post.tags.length > 0 ? post.tags.join(', ') : undefined,
        author,
        publisher: author
    }
    return JSON.stringify(data).replace(/</g, '\\u003c')
}
