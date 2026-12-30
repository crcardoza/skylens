const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 850 },
    });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    const has = (text) =>
      page.getByText(text, { exact: false }).first().waitFor();
    const fill = (id, value) => page.fill("#" + id, value);
    const response = await page.goto(
      process.env.URL_TEST || "http://127.0.0.1:8090/",
    );
    assert.equal(response.status(), 200);
    assert.equal(await page.title(), "SkyLens");
    await page.route("https://api.open-meteo.com/**", (r) =>
      r.fulfill({
        json: {
          current: {
            temperature_2m: 18,
            weather_code: 61,
            wind_speed_10m: 12,
            relative_humidity_2m: 80,
            is_day: 1,
            time: "2026-06-01T09:15",
          },
          hourly: {
            time: ["2026-06-01T09:00", "2026-06-01T10:00"],
            temperature_2m: [18, 19],
            precipitation_probability: [80, 50],
            weather_code: [61, 3],
          },
        },
      }),
    );
    const cityControl = await page.locator("#city").elementHandle();
    await page.locator("#city").click();
    await page.getByRole("listbox").getByRole("option", {name:"Asheville"}).click();
    assert.equal(await page.inputValue("#city"), "1");
    await page
      .locator("#forecast h2")
      .filter({ hasText: "Asheville" })
      .waitFor();
    await has("Humidity");
    assert.ok(await cityControl.evaluate(e => e.isConnected), "City control must survive refresh");
    await has("80%");
    await click("°C");
    await page.locator("#forecast").getByText(/°C/).first().waitFor();
    await click("Español");
    assert.equal(await page.locator("html").getAttribute("lang"), "es");
    await page.setViewportSize({ width: 360, height: 800 });
    await page.reload();
    await page.getByRole("button", { name: "English" }).waitFor();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    await click("English");
    assert.equal(await page.locator("html").getAttribute("lang"), "en");
    assert.deepEqual(errors, []);
    console.log("PASS SkyLens");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
