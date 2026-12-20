import { BLOG_DESCRIPTION, getPosts } from '@/core/components/blog/data/posts'
import { site } from '@/core/configs/site-config'
import type { BlogPost } from '@/types/semantics'

function escapeXml(value: string) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&apos;')
}

function postItem(post: BlogPost) {
    const link = escapeXml(new URL(`/blog/${post.slug}`, site.url).toString())
    return `<item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <description>${escapeXml(post.summary)}</description>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
    </item>`
}

export function GET() {
    const posts = getPosts()
    const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${site.name}, blog`)}</title>
    <link>${site.url}/blog</link>
    <atom:link href="${site.url}/rss" rel="self" type="application/rss+xml" />
    <description>${escapeXml(BLOG_DESCRIPTION)}</description>
    <language>en</language>
    ${posts.map(postItem).join('\n    ')}
  </channel>
</rss>`

    return new Response(feed, {
        headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' }
    })
}
