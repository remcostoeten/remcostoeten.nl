import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

async function expectAboutShell(page: Page) {
    await expect(page.getByRole('heading', { level: 1, name: 'About', exact: true })).toBeVisible()
    await expect(
        page.getByText('Dutch software engineer who started in graphic design').first()
    ).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Remco Stoeten' })).toBeVisible()
}

test('about shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto('/about')
            await expectAboutShell(page)
        },
        { baseURL }
    )
})

test('home footer About link commits the about shell', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    const trigger = page.getByRole('contentinfo').getByRole('link', { name: 'About', exact: true })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.click()
        await page.waitForURL((url) => url.pathname === '/about')
        await expectAboutShell(page)
    })
})
