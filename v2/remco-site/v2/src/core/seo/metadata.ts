import type { Metadata } from 'next'

import { site } from '@/core/configs/site-config'

export type SEOImage =
    | `/${string}`
    | {
          url: `/${string}`
          width?: number
          height?: number
          alt?: string
      }

type PageSEO = {
    title: string
    description: string
    path: `/${string}`
    image?: SEOImage
    languages?: Record<string, `/${string}`>
    article?: {
        publishedTime: string
        modifiedTime?: string
        section?: string
        tags?: readonly string[]
    }
}

const TITLE_LIMIT = 65
const DESCRIPTION_LIMIT = 160
const SHORTEST_SENTENCE_CUT = 70

const defaultImage = {
    url: '/opengraph-image',
    width: 1200,
    height: 630,
    alt: `${site.name}, ${site.jobTitle.toLowerCase()} from the Netherlands`
}

function clipDescription(text: string) {
    if (text.length <= DESCRIPTION_LIMIT) return text
    const head = text.slice(0, DESCRIPTION_LIMIT + 1)
    const sentenceEnd = Math.max(head.lastIndexOf('. '), head.lastIndexOf('? '))
    if (sentenceEnd >= SHORTEST_SENTENCE_CUT) return head.slice(0, sentenceEnd + 1)
    return `${head.slice(0, head.lastIndexOf(' ')).replace(/[,;:.]$/, '')}…`
}

function resolveImage(image: SEOImage | undefined, fallbackAlt: string) {
    if (!image) return defaultImage
    if (typeof image === 'string') {
        return { url: image, width: 1200, height: 630, alt: fallbackAlt }
    }
    return {
        url: image.url,
        width: image.width ?? 1200,
        height: image.height ?? 630,
        alt: image.alt ?? fallbackAlt
    }
}

export function pageSEO({
    title,
    description,
    path,
    image,
    languages,
    article
}: PageSEO): Metadata {
    const url = new URL(path, site.url).toString()
    const socialTitle = `${title} | ${site.name}`
    const summary = clipDescription(description)

    return {
        title: socialTitle.length > TITLE_LIMIT ? { absolute: title } : title,
        description: summary,
        alternates: {
            canonical: url,
            languages: languages
                ? Object.fromEntries(
                      Object.entries(languages).map(([language, href]) => [
                          language,
                          new URL(href, site.url).toString()
                      ])
                  )
                : undefined,
            types: { 'application/rss+xml': '/rss' }
        },
        openGraph: {
            locale: 'en_US',
            siteName: site.name,
            title: socialTitle,
            description: summary,
            url,
            images: [resolveImage(image, title)],
            ...(article
                ? {
                      type: 'article' as const,
                      publishedTime: article.publishedTime,
                      modifiedTime: article.modifiedTime,
                      section: article.section,
                      tags: article.tags ? [...article.tags] : undefined,
                      authors: [site.url]
                  }
                : { type: 'website' as const })
        },
        twitter: {
            card: 'summary_large_image',
            creator: '@remcostoeten',
            title: socialTitle,
            description: summary
        }
    }
}

/**
 * @name notFoundMetadata
 * @description Metadata for a dynamic route whose param matches nothing: a not-found title and noindex.
 * @example if (!post) return notFoundMetadata("Post not found");
 */
export function notFoundMetadata(title = 'Page not found'): Metadata {
    return { title, robots: { index: false } }
}
