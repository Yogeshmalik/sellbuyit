// Local integration tests (synthetic inputs only). Start API and Vite preview first.
// Install isolated browser tools as documented in README, then npm run test:browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { translate } from "../../src/locales/translate.js";
const t = (key) => translate("en", key);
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
    `${engine}: production preview routes, calculations, exports, retired history and responsive controls`,
    { timeout: 210000 },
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
          const links = await page
            .locator('a[href^="/"]:not([href^="//"])')
            .evaluateAll((nodes) =>
              nodes.map((node) => new URL(node.href).pathname),
            );
          for (const link of links)
            assert.ok(
              routes.includes(link),
              `${path} unknown internal link ${link}`,
            );
        }
        for (const [route, endpoint] of [
          ["/target-profit", "target-profit"],
          ["/maximum-buy-price", "maximum-buy-price"],
          ["/calculator", "sale"],
        ]) {
          await page.goto(`${base}${route}`);
          await page
            .getByRole("button", { name: t("Load example"), exact: true })
            .click();
          await page.locator("#transactionDate").fill("2026-12-02");
          const calculation = page.waitForResponse(
            (r) =>
              r.url().endsWith(`/api/calculations/${endpoint}`) &&
              r.request().method() === "POST",
          );
          await page
            .getByRole("button", { name: t("Calculate"), exact: true })
            .click();
          const result = await calculation;
          assert.ok(result.ok(), `${endpoint} HTTP ${result.status()}`);
          assert.equal((await result.json()).success, true);
          assert.equal(result.headers()["cache-control"], "no-store");
          await page
            .getByRole("button", {
              name: t("Reports and sharing"),
              exact: true,
            })
            .waitFor({ state: "visible" });
        }
        // Exercise the print component without opening an OS dialog. Native PDF saving is a manual check.
        await page.evaluate(() => {
          globalThis.print = () => {
            const sheet = document.querySelector(".sbi-report-sheet");
            if (!sheet || !document.body.classList.contains("sbi-printing"))
              throw new Error("Missing print sheet");
            document.body.dataset.testPrint = sheet.textContent.includes(
              "SellBuyIt",
            )
              ? "ready"
              : "bad";
            globalThis.dispatchEvent(new globalThis.Event("afterprint"));
          };
        });
        await page
          .getByRole("button", { name: t("Reports and sharing"), exact: true })
          .click();
        await page
          .getByRole("button", { name: t("Print / Save as PDF"), exact: true })
          .click();
        assert.equal(
          await page.locator("body").getAttribute("data-test-print"),
          "ready",
        );
        assert.equal(await page.locator("body.sbi-printing").count(), 0);
        const csv = page.waitForEvent("download");
        await page
          .getByRole("button", { name: t("Download CSV"), exact: true })
          .click();
        assert.match((await csv).suggestedFilename(), /SellBuyIt.*\.csv$/i);
        await page.locator(".report-image-options summary").click();
        const fields = page.locator(
          ".report-image-options input[type=checkbox]",
        );
        assert.ok(await fields.count());
        assert.equal(
          await page.locator(".report-image-options input:checked").count(),
          0,
        );
        await fields.first().check();
        await page
          .getByRole("button", { name: t("Prepare image"), exact: true })
          .click();
        await page.locator(".report-card-image").waitFor({ state: "visible" });
        const image = page.waitForEvent("download");
        await page
          .getByRole("button", { name: t("Download image"), exact: true })
          .click();
        assert.match((await image).suggestedFilename(), /SellBuyIt.*\.png$/i);
        // An upgrade removes old history and ignores old scenario URLs.
        await page.evaluate(() => {
          localStorage.setItem("sellbuyit.scenario-history.v1", "obsolete");
        });
        await page.goto(`${base}/calculator#scenario=%7B%7D`);
        await page.reload();
        await page.locator("#buyPrice").waitFor();
        assert.equal(
          await page.locator(".local-history, .scenario-restore").count(),
          0,
        );
        assert.equal(
          await page.evaluate(() =>
            localStorage.getItem("sellbuyit.scenario-history.v1"),
          ),
          null,
        );
        assert.equal(await page.evaluate(() => location.hash), "");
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
        const manifest = await page.request.get(`${base}/manifest.webmanifest`);
        assert.ok(manifest.ok());
        assert.equal((await manifest.json()).start_url, "/");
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

// Stage 10: test the actual built application, not just CSS source patterns.
for (const engine of ["chromium", "firefox", "webkit"]) {
  test(
    `${engine}: aligned controls, translations, hover/focus help and navigation`,
    { timeout: 180000 },
    async () => {
      await ready();
      const browser = await playwright[engine].launch({ headless: true });
      try {
        const page = await browser.newPage({
          viewport: { width: 1440, height: 900 },
        });
        await page.goto(`${base}/calculator`);
        const help = page.locator(".field-help").first();
        await help.waitFor({ state: "visible" });
        const tipId = await help.getAttribute("aria-describedby");
        assert.ok(tipId);
        const tooltip = page.locator(`[role="tooltip"][id="${tipId}"]`);
        assert.equal(
          await tooltip.textContent(),
          t(
            "Choose the broker whose charges should be used. Brokerage and demat charges can differ between brokers.",
          ),
        );
        await help.hover();
        await tooltip.waitFor({ state: "visible" });
        await page.keyboard.press("Escape");
        await tooltip.waitFor({ state: "hidden" });
        await page.mouse.move(0, 0);
        await help.focus();
        await tooltip.waitFor({ state: "visible" });
        await page.keyboard.press("Escape");
        await tooltip.waitFor({ state: "hidden" });
        for (const route of [
          "/calculator",
          "/target-profit",
          "/maximum-buy-price",
          "/trade-planning",
          "/compare",
          "/faq",
        ]) {
          await page.goto(`${base}${route}`);
          await page.locator("main h1").first().waitFor({ state: "visible" });
          for (const language of ["en", "hi", "hinglish"]) {
            await page.locator(".language-switch").selectOption(language);
            for (const width of [320, 390, 768, 1024, 1025, 1440]) {
              await page.setViewportSize({ width, height: 900 });
              const layout = await page.evaluate(() => {
                const visible = (el) => el.getClientRects().length > 0;
                const controls = [
                  ...document.querySelectorAll(
                    "input:not([type=checkbox]):not([type=radio]), select, textarea",
                  ),
                ].filter(visible);
                const undersized = controls
                  .filter(
                    (el) =>
                      parseFloat(getComputedStyle(el).fontSize) < 18 ||
                      el.getBoundingClientRect().height < 45,
                  )
                  .map((el) => el.id || el.tagName);
                const misaligned = [];
                for (const group of document.querySelectorAll(
                  ".form-grid, .advanced-grid, .target-settings, .review-fields",
                )) {
                  const fields = [...group.children].filter(
                    (el) => el.classList.contains("field") && visible(el),
                  );
                  for (let i = 0; i < fields.length; i++)
                    for (let j = i + 1; j < fields.length; j++) {
                      const a = fields[i],
                        b = fields[j];
                      if (
                        Math.abs(
                          a.getBoundingClientRect().top -
                            b.getBoundingClientRect().top,
                        ) > 1
                      )
                        continue;
                      const ac = a.querySelector("input, select, textarea"),
                        bc = b.querySelector("input, select, textarea");
                      if (
                        ac &&
                        bc &&
                        Math.abs(
                          ac.getBoundingClientRect().top -
                            bc.getBoundingClientRect().top,
                        ) > 1
                      )
                        misaligned.push([ac.id, bc.id]);
                    }
                }
                const overflow =
                  document.documentElement.scrollWidth >
                  globalThis.innerWidth + 2;
                const overflowing = overflow
                  ? [...document.querySelectorAll("body *")]
                      .filter(
                        (el) =>
                          visible(el) &&
                          !el.closest(
                            ".comparison-table, .planning-table, .result-table-scroll",
                          ),
                      )
                      .map((el) => ({
                        tag: el.tagName,
                        id: el.id,
                        className: el.getAttribute("class"),
                        right: Math.round(el.getBoundingClientRect().right),
                        width: Math.round(el.getBoundingClientRect().width),
                      }))
                      .filter((el) => el.right > globalThis.innerWidth + 2)
                      .slice(0, 12)
                  : [];
                return {
                  overflow,
                  overflowing,
                  pageWidth: document.documentElement.scrollWidth,
                  undersized,
                  misaligned,
                };
              });
              assert.equal(
                layout.overflow,
                false,
                `${engine} ${route} ${language} ${width} overflow (page ${layout.pageWidth}px): ${JSON.stringify(layout.overflowing)}`,
              );
              assert.deepEqual(
                layout.undersized,
                [],
                `${engine} ${route} ${language} ${width} controls`,
              );
              assert.deepEqual(
                layout.misaligned,
                [],
                `${engine} ${route} ${language} ${width} alignment`,
              );
            }
          }
        }
        // Comparison regression: test open optional fields and BOTH populated
        // table views at the original failing width, in every supported language.
        await page.setViewportSize({ width: 320, height: 900 });
        await page.goto(`${base}/compare`);
        await page.locator(".comparison-page h1").waitFor();
        await page.locator(".language-switch").selectOption("en");
        await page.locator(".comparison-tax-context summary").click();
        const assertComparisonWidth = async (context) => {
          const measured = await page.evaluate(() => ({
            page: document.documentElement.scrollWidth,
            viewport: globalThis.innerWidth,
          }));
          assert.ok(
            measured.page <= measured.viewport + 2,
            `${engine} /compare ${context} overflow: ${measured.page}px / ${measured.viewport}px`,
          );
        };
        const assertTableScroll = async () => {
          const scroll = await page
            .locator(".comparison-table")
            .evaluate((el) => {
              el.scrollLeft = 0;
              const wide = el.scrollWidth > el.clientWidth;
              el.scrollLeft = 100;
              const moved = el.scrollLeft > 0;
              el.scrollLeft = 0;
              return { wide, moved };
            });
          assert.deepEqual(
            scroll,
            { wide: true, moved: true },
            `${engine} comparison table must remain scrollable`,
          );
        };
        for (const language of ["en", "hi", "hinglish"]) {
          await page.locator(".language-switch").selectOption(language);
          await assertComparisonWidth(`${language} optional tax fields`);
        }
        await page.locator(".language-switch").selectOption("en");
        await page
          .getByLabel(t("Average buy price"), { exact: true })
          .fill("100");
        await page.getByLabel(t("Selling price"), { exact: true }).fill("120");
        await page
          .getByLabel(t("Number of shares"), { exact: true })
          .fill("10");
        await page
          .getByLabel(t("Sale / expected sale date"), { exact: true })
          .fill("2026-12-02");
        const comparisonResponse = page.waitForResponse(
          (r) =>
            r.url().endsWith("/api/calculations/compare") &&
            r.request().method() === "POST",
        );
        await page
          .getByRole("button", { name: t("Compare trade"), exact: true })
          .click();
        assert.ok(
          (await comparisonResponse).ok(),
          `${engine} comparison calculation failed`,
        );
        await page.locator(".comparison-table tbody tr").first().waitFor();
        for (const language of ["en", "hi", "hinglish"]) {
          await page.locator(".language-switch").selectOption(language);
          await assertComparisonWidth(`${language} trade results`);
          await assertTableScroll();
        }
        await page.locator(".language-switch").selectOption("en");
        await page
          .getByRole("button", { name: t("Compare pricing"), exact: true })
          .click();
        await page.locator(".comparison-statutory").waitFor();
        for (const language of ["en", "hi", "hinglish"]) {
          await page.locator(".language-switch").selectOption(language);
          await assertComparisonWidth(`${language} published pricing`);
          await assertTableScroll();
        }
        await page.locator(".language-switch").selectOption("en");
        await page.goto(`${base}/`);
        await page.setViewportSize({ width: 390, height: 844 });
        await page.locator(".mobile-nav-toggle").click();
        assert.equal(
          await page
            .locator('#primary-navigation a[href="/calculator"]')
            .getAttribute("aria-current"),
          "page",
        );
        await page.keyboard.press("Escape");
        assert.equal(
          await page
            .locator(".mobile-nav-toggle")
            .getAttribute("aria-expanded"),
          "false",
        );
        const touch = await browser.newContext({
          viewport: { width: 390, height: 844 },
          hasTouch: true,
        });
        try {
          const mobile = await touch.newPage();
          await mobile.goto(`${base}/calculator`);
          const trigger = mobile.locator(".field-help").first();
          await trigger.tap();
          await mobile.locator("[role=tooltip]:visible").waitFor();
          await trigger.tap();
          assert.equal(
            await mobile.locator("[role=tooltip]:visible").count(),
            0,
          );
        } finally {
          await touch.close();
        }
      } finally {
        await browser.close();
      }
    },
  );
}
