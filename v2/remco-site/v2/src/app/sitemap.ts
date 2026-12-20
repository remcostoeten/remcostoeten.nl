import type { MetadataRoute } from 'next'

import { getPosts, getTopics } from '@/core/components/blog/data/posts'
import { developerPackages, packagePath } from '@/core/components/packages/data/packages'
import { TOOLS } from '@/core/components/tools/constants/tools'
import { site } from '@/core/configs/site-config'

function entry(path: string, lastModified?: string): MetadataRoute.Sitemap[number] {
    return { url: new URL(path, site.url).toString(), lastModified }
}

export default function sitemap(): MetadataRoute.Sitemap {
    const posts = getPosts()

    return [
        entry('/'),
        entry('/about'),
        entry('/blog', posts[0]?.publishedAt),
        ...getTopics().map((topic) => entry(`/blog/topics/${topic.slug}`)),
        ...posts.map((post) => entry(`/blog/${post.slug}`, post.updatedAt ?? post.publishedAt)),
        entry('/packages'),
        entry('/components'),
        ...developerPackages.map((pkg) => entry(packagePath(pkg), pkg.updatedAt)),
        entry('/tools'),
        ...TOOLS.map((tool) => entry(`/tools/${tool.slug}`)),
        entry('/privacy', '2026-12-10'),
        entry('/terms', '2026-12-10')
    ]
}
