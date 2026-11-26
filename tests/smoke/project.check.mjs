// Run from the project root: npm run test:smoke
// No npm dependencies required. All checks (including Vitest): npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  readSavedInputs,
  saveInputs,
  forgetInputs,
} from "../../src/utils/savedInputs.js";
import {
  validateClient,
  toFieldErrors,
  friendlyNetworkError,
} from "../../src/utils/calculatorHelpers.js";
import { initial } from "../../src/utils/initialValues.js";
import { BSE_CATEGORIES } from "../../src/utils/bseCategories.js";
import {
  ruleForDate,
  bseTransactionRate,
} from "../../server/rules/marketRules.js";

const read = (path) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const storageKey = "sellbuyit.trade-inputs.v1";

function withStorage(run, blocked = false) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const store = new Map();
  const storage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      if (blocked) throw new Error("Storage unavailable");
      return storage;
    },
  });
  try {
    run(store);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
}

test("saved inputs are off by default and private fields are excluded", () => {
  withStorage((store) => {
    assert.equal(readSavedInputs(), null);
    assert.equal(
      saveInputs({ ...initial, targetValue: "5", results: { net: 100 } }),
      true,
    );
    const saved = JSON.parse(store.get(storageKey));
    assert.equal(saved.version, 1);
    for (const field of [
      "transactionDate",
      "ltcgUsed",
      "annualTaxableIncome",
      "targetValue",
      "results",
    ]) {
      assert.equal(Object.hasOwn(saved.values, field), false);
    }
    assert.equal(readSavedInputs().buyPrice, initial.buyPrice);
    assert.equal(forgetInputs(), true);
    assert.equal(readSavedInputs(), null);
  });
});

test("corrupted storage, unknown versions and invalid options are safe", () => {
  withStorage((store) => {
    store.set(storageKey, "{broken");
    assert.equal(readSavedInputs(), null);
    store.set(storageKey, JSON.stringify({ version: 2, values: {} }));
    assert.equal(readSavedInputs(), null);
    store.set(
      storageKey,
      JSON.stringify({
        version: 1,
        values: {
          broker: "unknown",
          quantity: "9".repeat(33),
          exchange: "NSE",
        },
      }),
    );
    assert.deepEqual(readSavedInputs(), { exchange: "NSE" });
  });
});

test("unavailable local storage never prevents calculation", () => {
  withStorage(() => {
    assert.equal(readSavedInputs(), null);
    assert.equal(saveInputs(initial), false);
    assert.equal(forgetInputs(), false);
  }, true);
});

for (const kind of ["sale", "target", "maximum"]) {
  test(`valid ${kind} inputs pass client validation`, () => {
    assert.deepEqual(validateClient(initial, kind, "percentage", "5"), {});
  });
}

test("client validation rejects invalid quantities, prices and targets", () => {
  const errors = validateClient(
    {
      ...initial,
      quantity: "1.5",
      buyPrice: "0",
      exchange: "BSE",
      bseGroup: "",
      ltcgUsed: "125001",
    },
    "target",
    "unknown",
    "0",
  );
  for (const key of [
    "quantity",
    "buyPrice",
    "bseGroup",
    "ltcgUsed",
    "targetType",
    "targetValue",
  ])
    assert.ok(errors[key], key);
});

test("mixed holdings require both share quantities", () => {
  const errors = validateClient(
    { ...initial, holdingType: "mixed", shortQuantity: "0", longQuantity: "" },
    "sale",
    "percentage",
    "5",
  );
  assert.ok(errors.shortQuantity);
  assert.ok(errors.longQuantity);
  assert.equal(errors.quantity, undefined);
});

test("friendly errors and field messages preserve user-facing information", () => {
  assert.deepEqual(toFieldErrors({ quantity: ["Enter shares", "other"] }), {
    quantity: "Enter shares",
  });
  assert.equal(friendlyNetworkError(new Error("Try again")), "Try again");
  assert.match(
    friendlyNetworkError(new TypeError("network")),
    /connection|offline/i,
  );
});

test("SPA rewrite supports direct calculator routes without swallowing APIs or assets", () => {
  const config = JSON.parse(read("vercel.json"));
  const rule = config.rewrites.find(
    (entry) => entry.destination === "/index.html",
  );
  const regex = new RegExp(`^${rule.source}$`);
  for (const path of [
    "/",
    "/calculator",
    "/target-profit",
    "/maximum-buy-price",
    "/missing",
  ])
    assert.ok(regex.test(path), path);
  for (const path of [
    "/api",
    "/api/health",
    "/api/calculations/sale",
    "/assets/app.js",
    "/icons/app-192.png",
    "/manifest.webmanifest",
    "/robots.txt",
    "/sitemap.xml",
  ])
    assert.equal(regex.test(path), false, path);
  assert.ok(
    config.headers.some(
      (entry) =>
        entry.source.startsWith("/api/") &&
        entry.headers.some(
          (h) => h.key === "Cache-Control" && h.value === "no-store",
        ),
    ),
  );
});

test("startup and lazy page loading share branded accessible markup", () => {
  const html = read("index.html");
  const loader = read("src/components/PageLoader.jsx");
  for (const source of [html, loader]) {
    assert.match(source, /role="status"/);
    assert.match(source, /sellbuyit-mark\.svg/);
    assert.match(source, /page-loader__track/);
  }
  assert.match(read("src/App.jsx"), /fallback=\{<PageLoader\s*\/>\}/);
  assert.match(
    read("src/styles/page-loader.css"),
    /prefers-reduced-motion:\s*reduce/,
  );
});

test("mobile zoom safeguards preserve the user's ability to zoom", () => {
  const viewport = read("index.html").match(/<meta name="viewport"[^>]*>/)?.[0];
  assert.ok(viewport);
  assert.doesNotMatch(
    viewport,
    /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(?:\.0)?[",]/i,
  );
  assert.match(read("src/styles/calculator-layout.css"), /font-size:\s*16px/);
  assert.match(read("src/styles/responsive-layout.css"), /font-size:\s*17px/);
});

test("all BSE dropdown categories and legacy groups resolve to the configured rates", () => {
  const market = ruleForDate("2026-10-08");
  for (const [id] of BSE_CATEGORIES) {
    assert.equal(
      bseTransactionRate(market, id),
      market.exchanges.BSE.categories[id].rate,
    );
  }
  assert.equal(
    bseTransactionRate(market, "A"),
    bseTransactionRate(market, "standard375"),
  );
  assert.equal(bseTransactionRate(market, "not-a-group"), undefined);
  assert.equal(bseTransactionRate(market, "constructor"), undefined);
});

test("Stage 1 rule boundaries and BSE ambiguity are explicit", async () => {
  const { taxReference, BSE_GROUP_MAPPINGS } =
    await import("../../server/rules/marketRules.js");
  assert.match(taxReference("2026-03-31").name, /111A/);
  assert.match(taxReference("2026-04-01").name, /196 \/ 198/);
  const market = ruleForDate("2026-10-08");
  for (const [group, category] of Object.entries(BSE_GROUP_MAPPINGS)) {
    if (typeof category === "string")
      assert.equal(
        bseTransactionRate(market, group),
        bseTransactionRate(market, category),
      );
    else assert.equal(bseTransactionRate(market, group), undefined);
  }
  for (const group of ["P", "ZP", "SS", "ST", "NS", "NT"])
    assert.equal(bseTransactionRate(market, group), undefined);
});

test("new financial context is excluded from local storage", () => {
  withStorage((store) => {
    const extra = {
      purchaseDate: "2024-02-01",
      actualBuyCharges: "40",
      deductibleBuyCharges: "30",
      eligibleShortLoss: "100",
      eligibleLongLoss: "200",
      basicExemptionShort: "5000",
      basicExemptionLong: "6000",
      tickSize: "0.05",
    };
    assert.equal(saveInputs({ ...initial, ...extra }), true);
    const saved = JSON.parse(store.get(storageKey)).values;
    for (const key of Object.keys(extra))
      assert.equal(Object.hasOwn(saved, key), false, key);
  });
});

test("client rejects historical expense inconsistency and oversized orders", () => {
  const errors = validateClient(
    {
      ...initial,
      actualBuyCharges: "30",
      deductibleBuyCharges: "31",
      buyOrders: "10001",
      basicExemptionShort: "500001",
    },
    "sale",
    "percentage",
    "5",
  );
  for (const key of ["deductibleBuyCharges", "buyOrders", "basicExemptionLong"])
    assert.ok(errors[key], key);
});

test("both API environments use the shared request handler", () => {
  for (const file of ["server/index.js", "api/calculations/[calculation].js"])
    assert.match(read(file), /handleCalculation/);
});

test("Stage 2 local language choices preserve unknown authoritative text", async () => {
  const { translate, readLanguage, saveLanguage } =
    await import("../../src/locales/translate.js");
  const { messages } = await import("../../src/locales/messages.js");
  for (const [english, pair] of Object.entries(messages)) {
    assert.equal(translate("en", english), english);
    assert.ok(
      pair.every((value) => typeof value === "string" && value.length > 0),
    );
    assert.equal(translate("hi", english), pair[0]);
    assert.equal(translate("hinglish", english), pair[1]);
  }
  assert.equal(
    translate("hi", "unknown authoritative server message"),
    "unknown authoritative server message",
  );
  withStorage((store) => {
    assert.equal(readLanguage(), "en");
    assert.equal(saveLanguage("hi"), true);
    assert.equal(readLanguage(), "hi");
    assert.equal(saveLanguage("invalid"), false);
    assert.equal(store.size, 1);
    assert.equal(store.get("sellbuyit.language.v1"), "hi");
  });
  withStorage(() => {
    assert.equal(readLanguage(), "en");
    assert.equal(saveLanguage("hi"), false);
  }, true);
});

test("Stage 2 native date fields, zoom guard and opt-in storage remain intact", () => {
  const source = read("src/components/TradeInputs.jsx");
  assert.match(source, /input\("transactionDate", "date"\)/);
  assert.match(source, /input\("purchaseDate", "date"\)/);
  assert.match(read("src/styles/responsive-layout.css"), /font-size:\s*18px/);
  assert.match(
    read("src/pages/CalculatorPage.jsx"),
    /rememberInputs\) setStorageError\(saveInputs/,
  );
  assert.doesNotMatch(
    read("src/utils/quickMath.js"),
    /\beval\s*\(|\bfetch\s*\(/,
  );
});

test("Stage 3 education routes are linked, indexed and supported by SPA routing", () => {
  const app = read("src/App.jsx"),
    metadata = read("src/components/PageMetadata.jsx"),
    sitemap = read("public/sitemap.xml");
  const rewrite = JSON.parse(read("vercel.json")).rewrites.find(
    (rule) => rule.destination === "/index.html",
  );
  const pattern = new RegExp(`^${rewrite.source}$`);
  for (const path of [
    "/how-it-works",
    "/faq",
    "/sources",
    "/privacy",
    "/terms",
  ]) {
    assert.ok(app.includes(`path="${path}"`), path);
    assert.ok(app.includes(`to="${path}"`), path);
    assert.ok(metadata.includes(`"${path}"`), path);
    assert.ok(
      sitemap.includes(`https://sellbuyit.vercel.app${path}</loc>`),
      path,
    );
    assert.ok(pattern.test(path), path);
  }
  assert.doesNotMatch(app, /href="#about"/);
});

test("Stage 3 content has 15 FAQs, complete language variants and valid source references", async () => {
  const { faqs, charges, journey, guideCards, example, local } =
    await import("../../src/content/education.js");
  const { privacy, terms } = await import("../../src/content/policies.js");
  const { sourceGroups, sourcePath } =
    await import("../../src/content/educationSources.js");
  assert.equal(faqs.length, 15);
  assert.equal(new Set(faqs.map((f) => f.id)).size, 15);
  assert.equal(charges.length, 13);
  assert.equal(journey.length % 2, 0);
  const tuples = [
    ...guideCards.map((c) => c.text),
    ...journey,
    ...charges.flatMap((c) => c.slice(0, 4)),
    ...faqs.flatMap((f) => [f.q, f.a]),
    ...privacy.flat(),
    ...terms.flat(),
    example.question,
    example.explanation,
  ];
  for (const tuple of tuples) {
    assert.equal(tuple.length, 3);
    for (const language of ["en", "hi", "hinglish"])
      assert.ok(local(language, tuple).trim());
  }
  const known = new Set([...sourceGroups.map((g) => g.id), "privacy", "terms"]);
  for (const id of [
    ...faqs.map((f) => f.source),
    ...charges.map((c) => c[4]),
  ]) {
    assert.ok(known.has(id), id);
    assert.ok(sourcePath(id).startsWith("/"));
  }
  for (const group of sourceGroups)
    for (const link of group.links) {
      assert.equal(new URL(link.url).protocol, "https:");
      assert.match(link.lastVerified ?? link.reviewed, /^\d{4}-\d{2}-\d{2}$/);
    }
  assert.equal(example.options[example.correct], "₹150");
  assert.equal(
    sourceGroups
      .find((g) => g.id === "exchange")
      .links.find((l) => l.name.startsWith("BSE")).lastVerified,
    ruleForDate("2026-10-08").exchanges.BSE.lastVerified,
  );
});

test("Stage 3 educational search and examples stay local and accessible", () => {
  const page = read("src/pages/EducationPage.jsx");
  assert.match(page, /type="search"/);
  assert.match(page, /<details/);
  assert.match(page, /scope="col"/);
  assert.match(page, /scope="row"/);
  assert.match(page, /aria-live="polite"/);
  assert.match(page, /rel="noopener noreferrer"/);
  assert.doesNotMatch(
    page,
    /\b(?:fetch|eval)\s*\(|dangerouslySetInnerHTML|localStorage/,
  );
  assert.match(read("src/styles/education.css"), /font-size:\s*18px/);
});

test("Stage 4 route and endpoint are included without changing SPA rewrites", () => {
  const app = read("src/App.jsx");
  assert.match(app, /path="\/compare"/);
  assert.match(app, /to="\/compare"/);
  assert.match(read("src/components/PageMetadata.jsx"), /"\/compare"/);
  assert.match(read("public/sitemap.xml"), /sellbuyit\.vercel\.app\/compare/);
  const rewrite = JSON.parse(read("vercel.json")).rewrites.find(
    (r) => r.destination === "/index.html",
  );
  const re = new RegExp(`^${rewrite.source}$`);
  assert.ok(re.test("/compare"));
  assert.ok(!re.test("/api/calculations/compare"));
  assert.match(read("server/calculators/request.js"), /comparisonSchema/);
  assert.match(
    read("server/calculators/comparison.js"),
    /calculateSale\(input\)/,
  );
});
test("Stage 4 public tariffs distinguish supported plans from references", async () => {
  const { BROKERS, BROKER_IDS } =
    await import("../../server/brokers/brokerRules.js");
  const { allBrokers, supplemental, referenceBrokers } =
    await import("../../src/content/comparisonTariffs.js");
  assert.equal(BROKER_IDS.length, 5);
  assert.equal(BROKERS.fyers.effectiveFrom, "2026-11-27");
  assert.equal(BROKERS.fyers.dp.per, "scrip-day");
  assert.equal(BROKERS.fyers.brokerage.rate, "0.003");
  assert.equal(allBrokers.length, 7);
  for (const b of referenceBrokers) {
    assert.ok(b.referenceOnly);
    assert.ok(!Object.hasOwn(BROKERS, b.id));
  }
  for (const b of allBrokers)
    for (const source of supplemental[b.id].sources) {
      assert.equal(new URL(source.url).protocol, "https:");
      assert.match(source.lastVerified, /^\d{4}-\d{2}-\d{2}$/);
    }
  assert.equal(supplemental.angelone.withdraw, null);
});
test("Stage 4 filters and requests preserve privacy and mobile controls", () => {
  const page = read("src/pages/ComparisonPage.jsx");
  assert.match(page, /AbortController/);
  assert.match(page, /\/api\/calculations\/compare/);
  assert.match(page, /scope="col"/);
  assert.match(page, /scope="row"/);
  assert.doesNotMatch(page, /localStorage|dangerouslySetInnerHTML/);
  assert.match(read("src/styles/comparison.css"), /font-size:18px/);
  assert.match(read("server/validation.js"), /3650/);
});

test("Stage 5 date boundaries and FIFO credit order are deterministic", async () => {
  const { firstLongTermDate, taxYear, fifoOrder } =
    await import("../../server/calculators/planningDates.js");
  assert.equal(firstLongTermDate("2024-02-29"), "2025-03-01");
  assert.equal(firstLongTermDate("2025-12-31"), "2027-01-01");
  assert.equal(firstLongTermDate("2025-11-27"), "2026-11-28");
  assert.equal(taxYear("2026-03-31"), 2025);
  assert.equal(taxYear("2026-04-01"), 2026);
  assert.deepEqual(
    fifoOrder([
      { creditDate: "2026-01-02" },
      { creditDate: "2026-01-01" },
      { creditDate: "2026-01-01" },
    ]).map((l) => l.index),
    [1, 2, 0],
  );
});
test("Stage 5 routes, shared endpoint and private input safeguards", () => {
  const app = read("src/App.jsx"),
    meta = read("src/components/PageMetadata.jsx"),
    sitemap = read("public/sitemap.xml");
  const rewrite = JSON.parse(read("vercel.json")).rewrites.find(
    (r) => r.destination === "/index.html",
  );
  const re = new RegExp(`^${rewrite.source}$`);
  for (const path of ["/trade-planning", "/sell-or-wait"]) {
    assert.ok(app.includes(`path="${path}"`));
    assert.ok(app.includes(`to="${path}"`));
    assert.ok(meta.includes(`"${path}"`));
    assert.ok(sitemap.includes(`${path}</loc>`));
    assert.ok(re.test(path));
  }
  assert.ok(!re.test("/api/calculations/planning"));
  assert.match(read("server/calculators/request.js"), /planningSchema/);
  const page = read("src/pages/PlanningPage.jsx");
  assert.match(page, /AbortController/);
  assert.match(page, /\/api\/calculations\/planning/);
  assert.doesNotMatch(page, /localStorage|dangerouslySetInnerHTML/);
  assert.match(read("src/styles/planning.css"), /font-size:18px/);
});
test("Stage 5 restores right-aligned desktop nav without overriding the mobile menu", () => {
  assert.doesNotMatch(
    read("src/styles/calculator-experience.css"),
    /min-width[^}]+justify-content:\s*flex-start/,
  );
  assert.match(
    read("src/styles/header-footer.css"),
    /min-width:1025px[\s\S]*justify-content:flex-end/,
  );
  assert.match(
    read("src/styles/header-footer.css"),
    /max-width: 1024px[\s\S]*\.topbar__nav\.is-open/,
  );
});
