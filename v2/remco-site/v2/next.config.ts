import type { NextConfig } from 'next'

import createMDX from '@next/mdx'

const root = import.meta.dirname
const exposeTestingApi = process.env.EXPOSE_TESTING_API === '1'

//allows to open the dev server on another local device
// value  e.g.: 192.xxx.x.xx
const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

const nextConfig: NextConfig = {
    pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'mdx'],
    turbopack: {
        root,
        rules: {
            '*.css': { loaders: ['@tailwindcss/turbopack'] }
        }
    },
    allowedDevOrigins,
    cacheComponents: true,
    partialPrefetching: true,
    reactCompiler: true,
    experimental: {
        turbopackRustReactCompiler: true,
        exposeTestingApiInProductionBuild: exposeTestingApi
    },
    images: {
        formats: ['image/avif', 'image/webp'],
        qualities: [60, 75],
        remotePatterns: [
            { protocol: 'https', hostname: 'lastfm-img.freetls.fastly.net', pathname: '/i/u/**' },
            { protocol: 'https', hostname: 'i.scdn.co', pathname: '/image/**' }
        ]
    },
    headers() {
        return [
            {
                source: '/:path*',
                missing: [{ type: 'host', value: '(?:www\\.)?remcostoeten\\.(?:nl|com)' }],
                headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]
            }
        ]
    },
    redirects() {
        return [
            {
                source: '/:path*',
                has: [{ type: 'host', value: 'remcostoeten.nl' }],
                destination: 'https://www.remcostoeten.nl/:path*',
                permanent: true
            },
            {
                source: '/:path*',
                has: [{ type: 'host', value: 'remcostoeten.com' }],
                destination: 'https://www.remcostoeten.com/:path*',
                permanent: true
            },
            ...['empty-states', 'animated-icons', 'gpui-empty-states'].map((slug) => ({
                source: `/packages/${slug}`,
                destination: `/components/${slug}`,
                permanent: true
            })),
            { source: '/topics', destination: '/blog', permanent: true },
            { source: '/topics/:topic', destination: '/blog/topics/:topic', permanent: true },
            { source: '/categories', destination: '/blog', permanent: true },
            { source: '/categories/:topic', destination: '/blog/topics/:topic', permanent: true },
            { source: '/blog/categories', destination: '/blog', permanent: true },
            { source: '/blog/topics', destination: '/blog', permanent: true },
            {
                source: '/blog/scalable-drizzle-orm-setup',
                destination: '/blog/semantic-types-are-awesome',
                permanent: true
            },
            {
                source: '/blog/categories/:topic',
                destination: '/blog/topics/:topic',
                permanent: true
            },
            { source: '/og', destination: '/opengraph-image', permanent: true },
            { source: '/tools/:slug/og', destination: '/opengraph-image', permanent: true },
            {
                source: '/blog/:image(opengraph-image|twitter-image)',
                destination: '/opengraph-image',
                permanent: true
            },
            {
                source: '/blog/topics/:image(opengraph-image|twitter-image)',
                destination: '/opengraph-image',
                permanent: true
            }
        ]
    }
}

const withMDX = createMDX({
    options: {
        remarkPlugins: ['remark-gfm'],
        rehypePlugins: [['@shikijs/rehype', { theme: 'github-dark' }]]
    }
})

export default withMDX(nextConfig)
