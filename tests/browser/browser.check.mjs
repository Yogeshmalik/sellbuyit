// Local integration tests (synthetic inputs only). Start API and Vite preview first.
// Install isolated browser tools as documented in README, then npm run test:browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const base = process.env.SBI_TEST_URL || "http://127.0.0.1:4173";
const url = new URL(base);
if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))
  throw new Error("Browser tests run against local servers only.");
const modulePath =
  process.env.SBI_PLAYWRIGHT_MODULE ||
  ".browser-tools/node_modules/playwright/index.mjs";
const playwright = await import(pathToFileURL(resolve(modulePath)).href);
const routes = [
  "/",
  "/calculator",
  "/target-profit",
  "/maximum-buy-price",
  "/trade-planning",
  "/sell-or-wait",
  "/compare",
  "/how-it-works",
  "/faq",
  "/sources",
  "/privacy",
  "/terms",
];
async function ready() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${base}/api/health`, {
        signal: AbortSignal.timeout(1500),
      });
      if (res.ok && (await res.json()).data?.status === "ok") return;
    } catch {
      /* wait for local processes */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(
    "Start the local API and Vite preview before running browser checks.",
  );
}
for (const engine of ["chromium", "firefox", "webkit"]) {
  test(
    `${engine}: production preview routes, calculation, history and responsive controls`,
    { timeout: 150000 },
    async () => {
      await ready();
      const browser = await playwright[engine].launch({ headless: true });
      try {
        const page = await browser.newPage({
          viewport: { width: 1440, height: 900 },
          locale: "en-IN",
        });
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        for (const path of routes) {
          const response = await page.goto(`${base}${path}`);
          assert.ok(response?.ok(), path);
          await page.locator("main h1").first().waitFor({ state: "visible" });
          assert.match(await page.title(), /SellBuyIt/);
          assert.ok(await page.locator("header.topbar").isVisible());
          assert.ok(await page.locator("footer.site-footer").isVisible());
        }
        await page.goto(`${base}/calculator`);
        await page
          .getByRole("heading", { name: "Stock Sale Calculator", exact: true })
          .waitFor();
        await page
          .getByRole("button", { name: "Load example", exact: true })
          .click();
        await page.locator("#transactionDate").fill("2026-11-27");
        const calculation = page.waitForResponse(
          (r) =>
            r.url().includes("/api/calculations/sale") &&
            r.request().method() === "POST",
        );
        await page
          .getByRole("button", { name: "Calculate", exact: true })
          .click();
        const result = await calculation;
        assert.ok(result.ok(), `API HTTP ${result.status()}`);
        assert.equal((await result.json()).success, true);
        await page
          .getByRole("button", { name: "Reports and sharing", exact: true })
          .waitFor({ state: "visible" });
        await page.locator(".local-history summary").click();
        await page
          .getByRole("button", { name: "Review current inputs to save" })
          .click();
        await page
          .getByRole("button", { name: "Save basic draft", exact: true })
          .click();
        assert.equal(await page.locator(".local-history ol li").count(), 1);
        const saved = await page.evaluate(() =>
          JSON.parse(localStorage.getItem("sellbuyit.scenario-history.v1")),
        );
        assert.ok(saved.entries.sale.length === 1);
        assert.ok(
          !Object.hasOwn(saved.entries.sale[0].inputs, "transactionDate"),
        );
        await page.reload();
        await page.locator(".local-history summary").click();
        await page.getByRole("button", { name: "Review saved draft" }).click();
        await page
          .locator(".local-history")
          .getByRole("button", { name: "Apply inputs" })
          .click();
        assert.equal(await page.locator("#transactionDate").inputValue(), "");
        await page
          .locator(".local-history")
          .getByRole("button", { name: "Clear all local history" })
          .click();
        await page
          .locator(".local-history")
          .getByRole("button", { name: "Clear all local history" })
          .last()
          .click();
        assert.equal(
          await page.evaluate(() =>
            localStorage.getItem("sellbuyit.scenario-history.v1"),
          ),
          null,
        );
        await page.setViewportSize({ width: 390, height: 844 });
        await page.locator(".mobile-nav-toggle").waitFor({ state: "visible" });
        await page.locator(".mobile-nav-toggle").click();
        await page
          .locator("#primary-navigation")
          .getByRole("link", { name: "FAQs", exact: true })
          .click();
        await page
          .getByRole("heading", { name: "FAQs", exact: true })
          .waitFor();
        assert.ok(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth <= globalThis.innerWidth + 2,
          ),
          "mobile overflow",
        );
        await page.goto(`${base}/calculator`);
        await page.locator("#buyPrice").waitFor();
        assert.ok(
          await page
            .locator("#buyPrice")
            .evaluate(
              (node) => parseFloat(getComputedStyle(node).fontSize) >= 16,
            ),
        );
        assert.equal(
          await page
            .locator(".topbar")
            .evaluate((node) => getComputedStyle(node).position),
          "sticky",
        );
        await page.locator(".install-app summary").click();
        assert.ok(
          await page
            .locator(".install-app")
            .getByText(/Internet is still required/)
            .isVisible(),
        );
        await page.goto(`${base}/unknown-stage8-test`);
        await page.locator("#not-found-title").waitFor();
        assert.equal(
          await page.locator('meta[name="robots"]').getAttribute("content"),
          "noindex, follow",
        );
        assert.deepEqual(errors, [], "Unexpected browser runtime errors");
      } finally {
        await browser.close();
      }
    },
  );
}
