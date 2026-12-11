import { expect, test, type Page } from "@playwright/test";

const snow = {
  code: 73,
  temperature: -1.4,
  windSpeed: 31,
  windGust: 44,
  windDirection: 248,
  cloudCover: 1,
  rain: 0,
  snowfall: 1.2,
  snowDepth: 0.06,
  visibility: 2400,
  frozen: false,
};

async function openFooter(page: Page) {
  await page.goto("/");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
}

test("weather route answers the Lemmer weather or null", async ({ request }) => {
  const response = await request.get("/api/weather");
  expect(response.status()).toBe(200);
  const weather = await response.json();
  test.skip(weather === null, "Open-Meteo was unreachable during the build");
  expect(typeof weather.temperature).toBe("number");
  expect(typeof weather.frozen).toBe("boolean");
  expect(weather.cloudCover).toBeGreaterThanOrEqual(0);
  expect(weather.cloudCover).toBeLessThanOrEqual(1);
});

test("footer shows the live weather and previews other weather on press", async ({ page }) => {
  await page.route("**/api/weather", (route) => route.fulfill({ json: snow }));
  await openFooter(page);
  const readout = page.getByRole("contentinfo", { name: "Footer" }).getByRole("button");
  await expect(readout).toHaveText("Snow · -1° · WSW 5");
  await readout.click();
  await expect(readout).toHaveText("Preview · Thunderstorm");
});

test("footer hides the readout when the weather is unavailable", async ({ page }) => {
  await page.route("**/api/weather", (route) => route.fulfill({ json: null }));
  await openFooter(page);
  const footer = page.getByRole("contentinfo", { name: "Footer" });
  await expect(footer.getByText("Lemmer ·")).toBeVisible();
  await expect(footer.getByRole("button")).toHaveCount(0);
});
