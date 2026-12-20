import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

const path = '/tools/json-tool'

async function expectToolShell(page: Page) {
    await expect(page.getByRole('heading', { level: 1, name: 'JSON Tool' })).toBeVisible()
    await expect(page.getByText('Validate, format and minify JSON').first()).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'About JSON Tool' })).toBeVisible()
}

test('tool shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto(path)
            await expectToolShell(page)
        },
        { baseURL }
    )
})

test('tools grid card commits the tool page', async ({ page }) => {
    await page.goto('/tools')
    const trigger = page.getByRole('link', { name: /JSON Tool/ })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.hover()
        await trigger.click()
        await page.waitForURL((url) => url.pathname === path)
        await expectToolShell(page)
    })
})

test('more tools chip commits the tool page', async ({ page }) => {
    await page.goto('/tools/diff-checker')
    const trigger = page
        .getByRole('region', { name: 'More tools' })
        .getByRole('link', { name: 'JSON Tool', exact: true })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.hover()
        await trigger.click()
        await page.waitForURL((url) => url.pathname === path)
        await expectToolShell(page)
    })
})
