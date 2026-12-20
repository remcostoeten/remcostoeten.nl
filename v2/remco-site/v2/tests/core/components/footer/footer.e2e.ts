import { expect, test } from '@playwright/test'

test('footer serves the live weather in the HTML and previews other weather on press', async ({
    page,
    request
}) => {
    const html = await (await request.get('/')).text()
    const live = html.match(/<button[^>]*class="lm-wx"[^>]*>([^<]+)<\/button>/)?.[1]
    test.skip(!live, 'Open-Meteo was unreachable during the build')

    await page.goto('/')
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    const readout = page.getByRole('contentinfo', { name: 'Footer' }).getByRole('button')
    await expect(readout).toHaveText(/ · -?\d+° · [NESW]{1,3} \d+$/)
    await expect(async () => {
        await readout.click()
        await expect(readout).toHaveText(/^Preview · /, { timeout: 500 })
    }).toPass()
})
