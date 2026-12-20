import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

const path = '/components/animated-icons'

async function expectIconsShell(page: Page) {
    await expect(
        page.getByRole('heading', { level: 1, name: 'Animated icons for React' })
    ).toBeVisible()
    await expect(page.getByRole('button', { name: /^View \d+ more$/ })).toBeVisible()
}

test('animated icons shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto(path)
            await expectIconsShell(page)
        },
        { baseURL }
    )
})

test('components grid link commits the animated icons page', async ({ page }) => {
    await page.goto('/components')
    const trigger = page.getByRole('link', { name: 'Animated Icons', exact: true })
    await expect(trigger).toBeVisible()

    await instant(page, async () => {
        await trigger.click()
        await page.waitForURL((url) => url.pathname === path)
        await expectIconsShell(page)
    })
})

test('icon link opens its tile and the props change the code', async ({ page }) => {
    await page.goto(`${path}?component=heart`)
    await expect(page.getByRole('button', { name: 'Play the Heart icon' })).toBeVisible()
    const code = page.getByRole('group', { name: /^Code/ })
    await expect(code).toContainText('<AnimatedHeartIcon size={20} />')

    await page.getByRole('button', { name: /^Edit props/ }).click()
    const size = page.getByRole('group', { name: 'Size' })
    await size.getByRole('button', { name: '32' }).click()
    await page.getByRole('button', { name: 'Play the Heart icon' }).click()
    await expect(code).toContainText('<AnimatedHeartIcon size={32} filled />')
})

test('search finds icons by synonym and opens the best match', async ({ page }) => {
    await page.goto(path)
    const search = page.getByRole('combobox', { name: /^Search \d+ icons$/ })
    await expect(async () => {
        await page.keyboard.press('/')
        await expect(search).toBeFocused({ timeout: 250 })
    }).toPass()

    await search.fill('dark mode')
    await expect(page.getByRole('button', { name: 'Theme', exact: true })).toBeVisible()
    await search.press('Enter')
    await expect(page.getByRole('button', { name: 'Play the Theme icon' })).toBeVisible()

    await search.fill('xyzzy')
    await expect(page.getByText('No icon found for “xyzzy”')).toBeVisible()
    await page.getByRole('button', { name: 'Clear search' }).click()
    await expect(page.getByRole('button', { name: /^View \d+ more$/ })).toBeVisible()
})

test('search completes what is typed', async ({ page }) => {
    await page.goto(path)
    const search = page.getByRole('combobox', { name: /^Search \d+ icons$/ })
    await expect(async () => {
        await page.keyboard.press('/')
        await expect(search).toBeFocused({ timeout: 250 })
    }).toPass()

    await search.pressSequentially('mon')
    await expect(page.getByRole('option')).toHaveText(['monitor', 'money', 'month'])
    await search.press('ArrowDown')
    await search.press('Tab')
    await expect(search).toHaveValue('money')
    await expect(search).toBeFocused()
    await expect(page.getByRole('option')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Credit card', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Monitor', exact: true })).toBeHidden()

    await search.fill('fing')
    await page.getByRole('option', { name: 'fingerprint' }).click()
    await expect(search).toHaveValue('fingerprint')
    await expect(search).toBeFocused()
})
