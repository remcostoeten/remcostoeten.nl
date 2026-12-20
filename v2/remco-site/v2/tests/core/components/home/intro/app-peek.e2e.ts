import { expect, test, type Page } from '@playwright/test'

const app = 'https://doradb.app/app?theme=dark&tour=0'

async function openHome(page: Page) {
    await page.route('https://doradb.app/**', (route) =>
        route.fulfill({ contentType: 'text/html', body: '<title>Dora</title>' })
    )
    await page.goto('/')
    await page.waitForLoadState('networkidle')
}

function doraLink(page: Page) {
    return page.locator('#intro').getByRole('link', { name: 'Dora', exact: true })
}

test('the Dora app loads only once its link is hovered', async ({ page }) => {
    await openHome(page)
    const preview = page.locator(`#intro iframe[src="${app}"]`)
    await expect(preview).toHaveCount(0)

    await doraLink(page).hover()
    await expect(preview).toHaveAttribute('data-live', '')
    await expect(page.locator('#intro .fan-card').last()).toHaveCSS('opacity', '1')
})

test('a quick pass over the Dora link loads nothing', async ({ page }) => {
    await openHome(page)
    const box = await doraLink(page).boundingBox()
    if (!box) throw new Error('Dora link is not on the page')

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.move(0, 0)
    await page.waitForTimeout(400)
    await expect(page.locator('#intro iframe')).toHaveCount(0)
})

test('keyboard focus on the Dora link shows the app', async ({ page }) => {
    await openHome(page)
    await page.keyboard.press('Tab')
    await doraLink(page).focus()
    await expect(page.locator(`#intro iframe[src="${app}"]`)).toHaveCount(1)
    await expect(page.locator('#intro .fan-card').last()).toHaveCSS('opacity', '1')
})

test('the app opens below the link when there is no room above', async ({ page }) => {
    await openHome(page)
    await page.evaluate(() => window.scrollTo(0, 180))
    const link = doraLink(page)
    await link.hover()
    const card = page.locator('#intro .fan-card').last()
    await expect(card).toHaveCSS('opacity', '1')
    await page.waitForTimeout(600)

    const linkBox = await link.boundingBox()
    const cardBox = await card.boundingBox()
    if (!linkBox || !cardBox) throw new Error('the Dora link or its card is not on the page')
    expect(cardBox.y).toBeGreaterThan(linkBox.y + linkBox.height)
})
