import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

const path = '/components/empty-states'

async function expectEmptyStatesShell(page: Page) {
    await expect(
        page.getByRole('heading', { level: 1, name: 'Empty states for React' })
    ).toBeVisible()
    await expect(page.getByText("React empty state components I've built")).toBeVisible()
    await expect(page.getByRole('button', { name: /^View \d+ more$/ })).toBeVisible()
}

test('empty states shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto(path)
            await expectEmptyStatesShell(page)
        },
        { baseURL }
    )
})

test('components grid link commits the empty states page', async ({ page }) => {
    await page.goto('/components')
    const trigger = page.getByRole('link', { name: 'Empty States', exact: true })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.click()
        await page.waitForURL((url) => url.pathname === path)
        await expectEmptyStatesShell(page)
    })
})

test('framework switch keeps the open tile and shows Rust', async ({ page }) => {
    await page.goto(`${path}?component=activity`)
    await expect(page.getByText('No activity yet', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Activity', exact: true })).toBeHidden()

    await page
        .getByRole('navigation', { name: 'Framework' })
        .getByRole('link', { name: 'GPUI' })
        .click()
    await page.waitForURL('**/components/gpui-empty-states?component=activity')

    await expect(
        page.getByRole('heading', { level: 1, name: 'Empty states for GPUI' })
    ).toBeVisible()
    await expect(page.getByText('No activity yet', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Activity', exact: true })).toBeHidden()
    await expect(page.getByText('.illustration(Illustration::Activity)').first()).toBeVisible()
})

test('search finds states by synonym and opens the best match', async ({ page }) => {
    await page.goto(path)
    const search = page.getByRole('combobox', { name: /^Search \d+ states$/ })
    await expect(page.getByText('No photos yet', { exact: true })).toBeVisible()

    await expect(async () => {
        await page.keyboard.press('/')
        await expect(search).toBeFocused({ timeout: 250 })
    }).toPass()
    await expect(search).toHaveValue('')
    await search.fill('shopping basket')
    await expect(page.getByRole('button', { name: 'Cart', exact: true })).toBeVisible()
    await expect(page.getByText('No photos yet', { exact: true })).toBeHidden()

    await search.press('Enter')
    await expect(page.getByText('Your cart is empty', { exact: true })).toBeVisible()
    await expect(page).toHaveURL(/component=cart/)

    await search.fill('xyzzy')
    await expect(page.getByText('No state found for “xyzzy”')).toBeVisible()
    await page.getByRole('button', { name: 'Clear search' }).click()
    await expect(page.getByRole('button', { name: /^View \d+ more$/ })).toBeVisible()
})
