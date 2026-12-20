import { expect, test } from '@playwright/test'

test('v1 shows the previous homepage without the v2 header and footer', async ({ page }) => {
    await page.goto('/v1')
    await expect(page.getByRole('heading', { level: 1, name: 'Remco Stoeten' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Professional Experience' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Site' })).toHaveCount(0)
    await expect(page.getByRole('contentinfo', { name: 'Footer' })).toHaveCount(0)
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/)
    await expect(page).toHaveTitle('Previous design | Remco Stoeten')
})

test('the version toggle switches between the two designs', async ({ page }) => {
    await page.goto('/')
    const toggle = page.getByRole('group', { name: 'Design version' })
    await toggle.getByRole('link', { name: 'v1' }).click()
    await page.waitForURL((url) => url.pathname === '/v1')
    await expect(page.getByRole('heading', { level: 1, name: 'Remco Stoeten' })).toBeVisible()
    await toggle.getByRole('link', { name: 'v2' }).click()
    await page.waitForURL((url) => url.pathname === '/')
    await expect(
        page.getByRole('heading', { level: 1, name: "Hi, I'm Remco Stoeten" })
    ).toBeVisible()
})
