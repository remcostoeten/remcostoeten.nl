import { expect, test } from '@playwright/test'

test('unknown URL answers 404 with the not-found page', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Blog/ }).first()).toBeVisible()
    await expect(page).toHaveTitle('Page not found | Remco Stoeten')
})

test('unknown post shows the blog not-found page with latest posts', async ({ page }) => {
    await page.goto('/blog/this-post-does-not-exist')
    await expect(page.getByRole('heading', { level: 1, name: 'Post not found' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Latest posts' })).toBeVisible()
    await expect(page).toHaveTitle('Post not found | Remco Stoeten')
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/)
})
