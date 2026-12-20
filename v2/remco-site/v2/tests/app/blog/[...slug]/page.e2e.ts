import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

const path = '/blog/use-shortcut-release'
const title = 'I shipped the perfect keyboard shortcut hook'

async function expectPostShell(page: Page) {
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'why I built this' })).toBeVisible()
}

test('post shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto(path)
            await expectPostShell(page)
        },
        { baseURL }
    )
})

test('blog list link commits the post', async ({ page }) => {
    await page.goto('/blog')
    const trigger = page.getByRole('link', { name: new RegExp(title) })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.hover()
        await trigger.click()
        await page.waitForURL((url) => url.pathname === path)
        await expectPostShell(page)
    })
})

test('keep reading link commits the older post', async ({ page }) => {
    await page.goto('/blog/engineering/draft-system-implementation')
    const trigger = page
        .getByRole('navigation', { name: 'More posts' })
        .getByRole('link', { name: new RegExp(title) })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.hover()
        await trigger.click()
        await page.waitForURL((url) => url.pathname === path)
        await expectPostShell(page)
    })
})
