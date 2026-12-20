import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import vinext from 'vinext'
import { defineConfig } from 'vite'

export default defineConfig({
    build: {
        sourcemap: false
    },
    plugins: [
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
