import { expect, test, type Page } from '@playwright/test'

async function holdKey(page: Page, key: string, ms: number) {
    await page.keyboard.down(key)
    await page.waitForTimeout(ms)
    await page.keyboard.up(key)
}

async function open(page: Page, path: string) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
}

function scrollY(page: Page) {
    return page.evaluate(() => window.scrollY)
}

test('j scrolls down and k scrolls back up', async ({ page }) => {
    await open(page, '/')
    await holdKey(page, 'j', 400)
    const down = await scrollY(page)
    expect(down).toBeGreaterThan(150)

    await holdKey(page, 'k', 400)
    expect(await scrollY(page)).toBeLessThan(down)
})

test('shift+j scrolls twice as fast as j', async ({ page }) => {
    await open(page, '/')
    await holdKey(page, 'j', 300)
    const slow = await scrollY(page)

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.keyboard.down('Shift')
    await holdKey(page, 'J', 300)
    await page.keyboard.up('Shift')
    const fast = await scrollY(page)

    expect(fast).toBeGreaterThan(slow * 1.6)
})

test('j types instead of scrolling inside a text field', async ({ page }) => {
    await open(page, '/tools/json-tool')
    const field = page.locator('textarea, input[type=text], input:not([type])').first()
    await field.click()
    const before = await scrollY(page)
    await page.keyboard.type('jjkk')
    expect(await scrollY(page)).toBe(before)
    await expect(field).toHaveValue(/jjkk/)
})
