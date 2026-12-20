import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

const path = '/blog/topics/engineering'

async function expectTopicShell(page: Page) {
    await expect(page.getByRole('heading', { level: 1, name: 'Engineering' })).toBeVisible()
    await expect(
        page.getByRole('link', { name: /I shipped the perfect keyboard shortcut hook/ })
    ).toBeVisible()
}

test('topic shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto(path)
            await expectTopicShell(page)
        },
        { baseURL }
    )
})

test('topics index card commits the topic page', async ({ page }) => {
    await page.goto('/blog/topics')
    const trigger = page.locator(`a[href="${path}"]`).filter({ visible: true }).last()
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.click()
        await page.waitForURL((url) => url.pathname === path)
        await expectTopicShell(page)
    })
})

test('post breadcrumb commits the topic page', async ({ page }) => {
    await page.goto('/blog/use-shortcut-release')
    const trigger = page
        .getByRole('navigation', { name: 'Breadcrumb' })
        .getByRole('link', { name: 'Engineering', exact: true })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.hover()
        await trigger.click()
        await page.waitForURL((url) => url.pathname === path)
        await expectTopicShell(page)
    })
})
