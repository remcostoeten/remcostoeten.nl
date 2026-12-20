import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

async function expectToolsShell(page: Page) {
    await expect(page.getByRole('heading', { level: 1, name: 'Tools', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'All tools' })).toBeVisible()
    await expect(page.getByRole('link', { name: /JSON Tool/ })).toBeVisible()
}

test('tools shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto('/tools')
            await expectToolsShell(page)
        },
        { baseURL }
    )
})

test('home footer Tools link commits the tools shell', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    const trigger = page.getByRole('contentinfo').getByRole('link', { name: 'Tools', exact: true })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.click()
        await page.waitForURL((url) => url.pathname === '/tools')
        await expectToolsShell(page)
    })
})
