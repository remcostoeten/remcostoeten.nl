import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import vinext from 'vinext'
import { defineConfig } from 'vite'

import { blogPosts } from './vite/blog-posts'

export default defineConfig({
    build: {
        sourcemap: false
    },
    resolve: {
        // Swaps the disk-reading blog modules for their bundled .vite variants.
        alias: [{ find: /\/post-(files|content)$/, replacement: '/post-$1.vite' }]
    },
    plugins: [
        blogPosts(),
        tailwindcss(),
        vinext({ react: { compiler: true } }),
        cloudflare({
            viteEnvironment: {
                name: 'rsc',
                childEnvironments: ['ssr']
            }
        })
    ]
})
