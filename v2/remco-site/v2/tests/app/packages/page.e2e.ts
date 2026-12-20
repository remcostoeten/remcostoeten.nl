import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

async function expectPackagesShell(page: Page) {
    await expect(
        page.getByRole('heading', { level: 1, name: 'Packages', exact: true })
    ).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'All packages' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'use-shortcut', exact: true })).toBeVisible()
}

test('packages shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto('/packages')
            await expectPackagesShell(page)
        },
        { baseURL }
    )
})

test('home footer Packages link commits the packages shell', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    const trigger = page
        .getByRole('contentinfo')
        .getByRole('link', { name: 'Packages', exact: true })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.click()
        await page.waitForURL((url) => url.pathname === '/packages')
        await expectPackagesShell(page)
    })
})
