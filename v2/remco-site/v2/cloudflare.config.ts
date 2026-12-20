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
            runWorkerFirst: ['/*', '!/_next/static/*', '!/fonts/*', '!/projects/*']
        },
        env: {
            ASSETS: bindings.assets(),
            GITHUB_TOKEN: bindings.secret(),
            SPOTIFY_CLIENT_ID: bindings.secret(),
            SPOTIFY_CLIENT_SECRET: bindings.secret(),
            SPOTIFY_REFRESH_TOKEN: bindings.secret()
        }
    })
})
