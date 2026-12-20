import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

async function expectHomeShell(page: Page) {
    await expect(
        page.getByRole('heading', { level: 1, name: "Hi, I'm Remco Stoeten" })
    ).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Experience' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Projects' })).toBeVisible()
}

test('home shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto('/')
            await expectHomeShell(page)
        },
        { baseURL }
    )
})

test('breadcrumb Home on /about commits the home shell', async ({ page }) => {
    await page.goto('/about')
    const trigger = page
        .getByRole('navigation', { name: 'Breadcrumb' })
        .getByRole('link', { name: 'Home', exact: true })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.click()
        await page.waitForURL((url) => url.pathname === '/')
        await expectHomeShell(page)
    })
})
