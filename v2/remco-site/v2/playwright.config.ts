import { defineConfig, devices } from '@playwright/test'

const port = 4321
const baseURL = `http://localhost:${port}`

export default defineConfig({
    testDir: 'tests',
    testMatch: '**/*.e2e.ts',
    fullyParallel: false,
    workers: 1,
    retries: 0,
    timeout: 15_000,
    reporter: 'list',
    use: { baseURL },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    webServer: {
        command: `node_modules/.bin/next start --port ${port}`,
        env: { EXPOSE_TESTING_API: '1' },
        url: baseURL,
        reuseExistingServer: false
    }
})
