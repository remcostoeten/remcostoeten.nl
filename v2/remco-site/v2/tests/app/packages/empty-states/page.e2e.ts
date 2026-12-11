import { instant } from "@next/playwright";
import { expect, test, type Page } from "@playwright/test";

const path = "/packages/empty-states";

async function expectEmptyStatesShell(page: Page) {
  await expect(page.getByRole("heading", { level: 1, name: "Empty states" })).toBeVisible();
  await expect(page.getByText("set of animated illustrations").first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Building in Rust?" })).toBeVisible();
}

test("empty states shell is served on initial load", async ({ page, baseURL }) => {
  await instant(
    page,
    async () => {
      await page.goto(path);
      await expectEmptyStatesShell(page);
    },
    { baseURL },
  );
});

test("packages grid link commits the empty states page", async ({ page }) => {
  await page.goto("/packages");
  const trigger = page.getByRole("link", { name: "Empty States", exact: true });
  await expect(trigger).toBeVisible();

  await instant(page, async () => {
    await trigger.click();
    await page.waitForURL((url) => url.pathname === path);
    await expectEmptyStatesShell(page);
  });
});
