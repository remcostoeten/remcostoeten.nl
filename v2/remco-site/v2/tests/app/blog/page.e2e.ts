import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

async function expectBlogShell(page: Page) {
    await expect(page.getByRole('heading', { level: 1, name: 'Blog', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'All posts' })).toBeVisible()
    await expect(
        page.getByRole('link', { name: /I shipped the perfect keyboard shortcut hook/ })
    ).toBeVisible()
}

test('blog shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto('/blog')
            await expectBlogShell(page)
        },
        { baseURL }
    )
})

test('home footer Blog link commits the blog shell', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    const trigger = page.getByRole('contentinfo').getByRole('link', { name: 'Blog', exact: true })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.click()
        await page.waitForURL((url) => url.pathname === '/blog')
        await expectBlogShell(page)
    })
})
