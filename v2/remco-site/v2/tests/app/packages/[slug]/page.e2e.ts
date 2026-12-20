import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

const path = '/packages/use-shortcut'

async function expectPackageShell(page: Page) {
    await expect(page.getByRole('heading', { level: 1, name: 'use-shortcut' })).toBeVisible()
    await expect(page.getByText('A React hook for key combinations').first()).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Quick start' })).toBeVisible()
}

test('package shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto(path)
            await expectPackageShell(page)
        },
        { baseURL }
    )
})

test('packages grid link commits the package page', async ({ page }) => {
    await page.goto('/packages')
    const trigger = page.getByRole('link', { name: 'use-shortcut', exact: true })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.click()
        await page.waitForURL((url) => url.pathname === path)
        await expectPackageShell(page)
    })
})
