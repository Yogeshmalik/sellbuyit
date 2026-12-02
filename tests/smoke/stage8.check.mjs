// From root: npm run test:smoke (all Node checks, no dependencies)
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  readHistory,
  saveHistory,
  clearHistory,
} from "../../src/utils/scenarioHistory.js";
import {
  reviewStatus,
  indiaDate,
  reviewRows,
} from "../../src/utils/ruleFreshness.js";
import { sourceGroups } from "../../src/content/educationSources.js";
import { generateSeo, renderMetadata } from "../../scripts/build-seo.mjs";
import { pages, origin } from "../../src/content/pageMetadata.js";
const read = (path) =>
  readFile(new URL(`../../${path}`, import.meta.url), "utf8");
function storage(run, blocked = false) {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const store = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      if (blocked) throw new Error("blocked");
      return {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, v),
        removeItem: (k) => store.delete(k),
      };
    },
  });
  try {
    run(store);
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
}
test("Stage 8 history is bounded, private, opt-in, per-kind and clearable", () =>
  storage((store) => {
    assert.deepEqual(readHistory("sale"), []);
    for (let i = 1; i <= 7; i++)
      assert.equal(
        saveHistory("sale", {
          quantity: String(i),
          broker: "zerodha",
          buyPrice: "100",
          sellPrice: "120",
          annualTaxableIncome: "500000",
          purchaseDate: "2024-01-01",
          transactionDate: "2026-11-27",
          targetValue: "10",
          results: { net: "100" },
          dpCategory: "female",
        }),
        true,
      );
    assert.equal(readHistory("sale").length, 5);
    assert.equal(readHistory("sale")[0].inputs.quantity, "7");
    assert.deepEqual(Object.keys(readHistory("sale")[0].inputs).sort(), [
      "broker",
      "buyPrice",
      "quantity",
      "sellPrice",
    ]);
    assert.deepEqual(readHistory("target"), []);
    assert.equal(
      saveHistory("target", { buyPrice: "10", sellPrice: "11", quantity: "1" }),
      true,
    );
    assert.equal(
      Object.hasOwn(readHistory("target")[0].inputs, "sellPrice"),
      false,
    );
    assert.equal(clearHistory("sale"), true);
    assert.equal(readHistory("target").length, 1);
    assert.equal(clearHistory(), true);
    assert.equal(store.size, 0);
  }));
test("Stage 8 unavailable and tampered local history fails safely", () => {
  storage(() => {
    assert.deepEqual(readHistory("sale"), []);
    assert.equal(saveHistory("sale", { quantity: "10" }), false);
    assert.equal(clearHistory(), false);
  }, true);
  storage((store) => {
    store.set(
      "sellbuyit.scenario-history.v1",
      JSON.stringify({
        version: 1,
        entries: {
          sale: [
            { savedAt: "bad", inputs: { quantity: "10" } },
            { savedAt: "2026-11-27", inputs: { broker: "unknown" } },
            {
              savedAt: "2026-11-27",
              inputs: { quantity: "1", targetValue: "500", tax: "5" },
            },
          ],
        },
      }),
    );
    assert.deepEqual(
      readHistory("sale").map((x) => x.inputs),
      [{ quantity: "1" }],
    );
  });
});
test("Stage 8 freshness uses IST, valid dates and the exact 90-day review boundary", () => {
  assert.equal(indiaDate(new Date("2026-11-26T19:00:00Z")), "2026-11-27");
  assert.deepEqual(reviewStatus("2026-08-30", "2026-11-27"), {
    state: "recorded",
    days: 89,
  });
  assert.deepEqual(reviewStatus("2026-08-29", "2026-11-27"), {
    state: "due",
    days: 90,
  });
  for (const invalid of ["2026-02-30", "2026-11-28", null])
    assert.equal(reviewStatus(invalid, "2026-11-27").state, "unknown");
  const rows = reviewRows(sourceGroups, "2026-11-27");
  assert.ok(rows.length > 20);
  assert.ok(rows.every((x) => x.url.startsWith("https://")));
  assert.ok(
    rows.some((x) => x.name.includes("BSE") && x.date === "2026-10-08"),
  );
});
test("Stage 8 metadata shells cover every known route and keep asset references untouched", async () => {
  const html = await read("index.html");
  const dir = await mkdtemp(join(tmpdir(), "sbi-seo-"));
  try {
    await writeFile(join(dir, "index.html"), html);
    await generateSeo(dir);
    const config = JSON.parse(await read("vercel.json"));
    for (const [path, page] of Object.entries(pages)) {
      if (path === "/") continue;
      const file = await readFile(
        join(dir, "seo-pages", path.slice(1) + ".html"),
        "utf8",
      );
      assert.ok(
        file.includes(`<title>${page.title.replaceAll("&", "&amp;")}</title>`),
      );
      assert.ok(file.includes(`href="${origin + page.path}"`));
      assert.ok(file.includes('src="/src/main.jsx"'));
      assert.deepEqual(
        config.rewrites.find((r) => r.source === path),
        { source: path, destination: `/seo-pages/${path.slice(1)}.html` },
      );
    }
    assert.ok(
      renderMetadata(html, pages["/sources"]).includes("Sources &amp; Rules"),
    );
    assert.equal(await readFile(join(dir, "index.html"), "utf8"), html);
    const fallback = new RegExp(`^${config.rewrites.at(-1).source}$`);
    for (const path of [
      "/api/health",
      "/assets/main.js",
      "/favicon.svg",
      "/apple-touch-icon.png",
      "/seo-pages/faq.html",
      "/manifest.webmanifest",
    ])
      assert.equal(fallback.test(path), false, path);
    assert.equal(fallback.test("/unknown"), true);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("Stage 8 installation remains optional and online; image rendering is deferred", async () => {
  const install = await read("src/components/InstallApp.jsx");
  assert.match(install, /beforeinstallprompt/);
  assert.match(install, /Add to Home Screen/);
  assert.match(install, /Internet is still required/);
  assert.match(
    await read("src/reports/browserFiles.js"),
    /await import\(["']\.\/cardImage\.js["']\)/,
  );
  assert.doesNotMatch(await read("src/main.jsx"), /serviceWorker\.register/);
  const manifest = JSON.parse(await read("public/manifest.webmanifest"));
  assert.ok(manifest.shortcuts.some((x) => x.url === "/trade-planning"));
  assert.ok(manifest.shortcuts.some((x) => x.url === "/compare"));
});
