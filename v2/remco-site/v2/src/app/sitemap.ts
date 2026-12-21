import type { MetadataRoute } from 'next'

import { getPosts, getTopics, topicSlug } from '@/core/components/blog/data/posts'
import { developerPackages, packagePath } from '@/core/components/packages/data/packages'
import { TOOLS } from '@/core/components/tools/constants/tools'
import { site } from '@/core/configs/site-config'
import type { BlogPost } from '@/types/semantics'

function entry(path: string, lastModified?: string): MetadataRoute.Sitemap[number] {
    return { url: new URL(path, site.url).toString(), lastModified }
}

function latest(dates: readonly (string | undefined)[]) {
    return dates.reduce<string | undefined>(
        (newest, date) => (date && (!newest || date > newest) ? date : newest),
        undefined
    )
}

function postDate(post: BlogPost) {
    return post.updatedAt ?? post.publishedAt
}

export default function sitemap(): MetadataRoute.Sitemap {
    const posts = getPosts()

    return [
        entry('/'),
        entry('/about'),
        entry('/blog', latest(posts.map(postDate))),
        ...getTopics().map((topic) =>
            entry(
                `/blog/topics/${topic.slug}`,
                latest(posts.filter((post) => topicSlug(post.topic) === topic.slug).map(postDate))
            )
        ),
        ...posts.map((post) => entry(`/blog/${post.slug}`, postDate(post))),
        entry('/packages', latest(developerPackages.map((pkg) => pkg.updatedAt))),
        entry('/components'),
        ...developerPackages.map((pkg) => entry(packagePath(pkg), pkg.updatedAt)),
        entry('/r'),
        entry('/tools'),
        ...TOOLS.map((tool) => entry(`/tools/${tool.slug}`)),
        entry('/privacy', '2026-12-20'),
        entry('/terms', '2026-12-10')
    ]
}
