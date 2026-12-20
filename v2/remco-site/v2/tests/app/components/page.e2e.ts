import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

const moved = ['empty-states', 'animated-icons', 'gpui-empty-states']

async function expectComponentsShell(page: Page) {
    await expect(
        page.getByRole('heading', { level: 1, name: 'Components', exact: true })
    ).toBeVisible()
    await expect(page.getByRole('link', { name: 'Empty States', exact: true })).toBeVisible()
}

test('components shell is served on initial load', async ({ page, baseURL }) => {
    await instant(
        page,
        async () => {
            await page.goto('/components')
            await expectComponentsShell(page)
        },
        { baseURL }
    )
})

for (const slug of moved) {
    test(`old ${slug} URL redirects permanently and keeps its query`, async ({ request }) => {
        const response = await request.get(`/packages/${slug}?component=activity`, {
            maxRedirects: 0
        })
        expect(response.status()).toBe(308)
        expect(response.headers().location).toBe(`/components/${slug}?component=activity`)
    })
}
