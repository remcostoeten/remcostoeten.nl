import { ImageResponse } from 'next/og'

import { formatPostDate, getPost, getPosts } from '@/core/components/blog/data/posts'
import { loadOgSerif } from '@/core/seo/og-font'

const size = { width: 1200, height: 630 }

export function generateStaticParams() {
    return getPosts().map((post) => ({ slug: post.slug.split('/') }))
}

type Props = {
    params: Promise<{ slug: string[] }>
}

export async function GET(_request: Request, { params }: Props) {
    const { slug } = await params
    const post = getPost(slug.join('/'))
    if (!post) return new Response('Not found', { status: 404 })

    const serif = await loadOgSerif(post.title)

    return new ImageResponse(
        <div
            style={{
                position: 'relative',
                display: 'flex',
                width: '100%',
                height: '100%',
                background: '#111010',
                color: '#fafafa'
            }}
        >
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    background:
                        'radial-gradient(60% 70% at 88% 0%, rgba(255,140,60,0.22), rgba(255,140,60,0.06) 45%, rgba(255,140,60,0) 75%)'
                }}
            />
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 96,
                    right: 96,
                    display: 'flex',
                    borderLeft: '1px solid #2b2b2b',
                    borderRight: '1px solid #2b2b2b'
                }}
            />
            <div
                style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '64px 144px'
                }}
            >
                <div style={{ display: 'flex', fontSize: 22, letterSpacing: 2, color: '#fafafa' }}>
                    RS<span style={{ color: '#737373' }}>/</span>26
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div
                        style={{
                            display: 'flex',
                            fontFamily: serif ? 'Newsreader' : undefined,
                            fontSize: post.title.length > 56 ? 64 : 80,
                            fontWeight: 300,
                            letterSpacing: -1.5,
                            lineHeight: 1.05
                        }}
                    >
                        {post.title}
                    </div>
                    <div style={{ display: 'flex', fontSize: 28, color: '#a3a3a3' }}>
                        {`${post.topic} · ${formatPostDate(post.publishedAt)} · ${post.readMinutes} min read`}
                    </div>
                </div>
                <div style={{ display: 'flex', fontSize: 22, color: '#737373' }}>
                    {`remcostoeten.com/blog/${post.slug}`}
                </div>
            </div>
        </div>,
        {
            ...size,
            fonts: serif
                ? [{ name: 'Newsreader', data: serif, style: 'normal', weight: 300 }]
                : undefined
        }
    )
}
