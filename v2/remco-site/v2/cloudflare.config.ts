import { bindings, defineConfig, defineWorker } from 'cf/config'

export default defineConfig({
    worker: defineWorker({
        name: 'remcostoeten-nl-v2',
        entrypoint: './worker/index.ts',
        compatibilityDate: '2026-12-16',
        compatibilityFlags: ['nodejs_compat'],
        workersDev: true,
        observability: {
            enabled: true
        },
        assets: {
            htmlHandling: 'none',
            notFoundHandling: 'none',
            runWorkerFirst: [
                '/*',
                '!/_next/static/*',
                '!/about/*',
                '!/gpui-empty-states/*',
                '!/kiekje/*',
                '!/logos/*',
                '!/projects/*',
                '!/v1-assets/*',
                '!/*.mp4',
                '!/*.webm',
                '!/*.webp',
                '!/*.pdf',
                '!/icon-*.png',
                '!/favicon.ico'
            ]
        },
        env: {
            ASSETS: bindings.assets(),
            GITHUB_TOKEN: bindings.secret(),
            SPOTIFY_CLIENT_ID: bindings.secret(),
            SPOTIFY_CLIENT_SECRET: bindings.secret(),
            SPOTIFY_REFRESH_TOKEN: bindings.secret(),
            RA_SECRET: bindings.secret(),
            DATABASE_URL: bindings.secret(),
            FAVORITE_SECRET: bindings.secret()
        }
    })
})
