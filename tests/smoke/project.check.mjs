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
  assert.match(
    read("src/styles/calculator-layout.css"),
    /input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\),\s*select,\s*textarea\s*\{[^}]*font-size:\s*18px/,
  );
  assert.match(
    read("src/styles/responsive-layout.css"),
    /-webkit-touch-callout/,
  );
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
  assert.match(read("src/styles/calculator-layout.css"), /font-size:\s*18px/);
  assert.match(
    read("src/pages/CalculatorPage.jsx"),
    /rememberInputs\)\s*setStorageError\(\s*saveInputs/,
  );
  assert.doesNotMatch(
    read("src/utils/quickMath.js"),
    /\beval\s*\(|\bfetch\s*\(/,
  );
});

test("Stage 3 education routes are linked, indexed and supported by SPA routing", () => {
  const app = read("src/App.jsx"),
    metadata = read("src/content/pageMetadata.js"),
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
  assert.match(read("src/styles/calculator-layout.css"), /font-size:\s*18px/);
});

test("Stage 4 route and endpoint are included without changing SPA rewrites", () => {
  const app = read("src/App.jsx");
  assert.match(app, /path="\/compare"/);
  assert.match(app, /\["\/compare",\s*"Compare"\]/);
  assert.match(app, /to=\{path\}/);
  assert.match(read("src/content/pageMetadata.js"), /"\/compare"/);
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
  assert.match(read("src/styles/calculator-layout.css"), /font-size:\s*18px/);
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
    meta = read("src/content/pageMetadata.js"),
    sitemap = read("public/sitemap.xml");
  const rewrite = JSON.parse(read("vercel.json")).rewrites.find(
    (r) => r.destination === "/index.html",
  );
  const re = new RegExp(`^${rewrite.source}$`);
  for (const path of ["/trade-planning", "/sell-or-wait"]) {
    assert.ok(app.includes(`path="${path}"`));
    assert.ok(app.includes(`to="${path}"`) || app.includes(`["${path}",`));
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
  assert.match(read("src/styles/calculator-layout.css"), /font-size:\s*18px/);
});
test("Stage 5 restores right-aligned desktop nav without overriding the mobile menu", () => {
  assert.doesNotMatch(
    read("src/styles/calculator-experience.css"),
    /min-width[^}]+justify-content:\s*flex-start/,
  );
  assert.match(
    read("src/styles/header-footer.css"),
    /min-width:\s*1025px[\s\S]*justify-content:\s*flex-end/,
  );
  assert.match(
    read("src/styles/header-footer.css"),
    /max-width: 1024px[\s\S]*\.topbar__nav\.is-open/,
  );
});

test("Stage 6 report preserves server amounts, line-item sources, dates and separated service fees", async () => {
  const { makeReport, reportTime, reportFilename, reportCsv } =
    await import("../../src/reports/reportModel.js");
  const time = new Date("2026-11-26T20:00:00Z");
  const source = {
    name: "Official fixture source",
    url: "https://example.com/source",
    lastVerified: "2026-11-26",
  };
  const data = {
    transaction: {
      ruleSet: "example-rule",
      ruleRevision: "example-revision",
      sources: [source],
      warnings: ["Fixture assumption"],
    },
    values: { acquisitionCost: "10000.01" },
    charges: {
      buyTotal: "10.01",
      sellTotal: "20.03",
      total: "30.04",
      items: [
        {
          name: "STT - sell",
          side: "sell",
          base: "12000.12",
          rate: "0.001",
          amount: "12.00",
          source,
          reason: "Fixture reason",
          rounding: "Nearest rupee",
        },
      ],
    },
    tax: { totalTax: "400.05" },
    result: {
      netProfit: "1570.07",
      brokerProceeds: "11970.08",
      afterTaxProceeds: "11570.03",
    },
  };
  const before = JSON.stringify(data);
  const r = makeReport({
    kind: "sale",
    inputs: { broker: "zerodha", quantity: "100" },
    data,
    date: time,
  });
  const csv = reportCsv(r);
  assert.equal(JSON.stringify(data), before);
  assert.equal(reportTime(time).stamp, "2026-11-27_01-30-00-IST");
  assert.equal(
    reportFilename("sale", r.time, "pdf"),
    "SellBuyIt-Stock-Sale-2026-11-27_01-30-00-IST.pdf",
  );
  for (const value of [
    "₹1570.07",
    "₹11970.08",
    "₹400.05",
    "₹12.00",
    "2026-11-26",
    "example-revision",
    source.url,
    "Fixture assumption",
    "Government",
    "Separate account and fund-transfer costs (not included)",
  ])
    assert.ok(csv.includes(value), value);
  assert.equal(
    makeReport({
      kind: "sale",
      data: { ...data, result: { netProfit: "-0.01" } },
    })
      .sections.flatMap((s) => s.rows)
      .some((row) => row.includes("-₹0.01")),
    true,
  );
});
test("Stage 6 CSV neutralizes spreadsheet formulas and safely quotes Unicode and delimiters", async () => {
  const { csvCell } = await import("../../src/reports/reportModel.js");
  for (const value of [
    "=SUM(1,2)",
    " +1+2",
    "@SUM(1,2)",
    "-1+2",
    "\t=1",
    "＝1+2",
  ])
    assert.ok(csvCell(value).startsWith("\"'"));
  assert.equal(csvCell("-123.45"), '"-123.45"');
  assert.equal(csvCell('हिन्दी, "test"'), '"हिन्दी, ""test"""');
});
test("Stage 6 scenarios round-trip locally and shared links exclude private and inactive inputs", async () => {
  const { makeScenario, parseScenario, scenarioUrl, parseScenarioFragment } =
    await import("../../src/reports/scenario.js");
  const { reportTime } = await import("../../src/reports/reportModel.js");
  const inputs = {
    broker: "zerodha",
    exchange: "NSE",
    holdingType: "short",
    quantity: "97",
    shortQuantity: "40",
    buyPrice: "281.80",
    sellPrice: "290",
    transactionDate: "2026-11-26",
    purchaseDate: "2025-10-01",
    annualTaxableIncome: "1000000",
    ltcgUsed: "20000",
    actualBuyCharges: "25",
    targetValue: "500",
    eligibleShortLoss: "10",
    dpCategory: "female",
  };
  const scenario = makeScenario("sale", inputs, reportTime(), {
    transaction: { ruleSet: "fixture", ruleRevision: "fixture-v1" },
  });
  assert.equal(scenario.previousRules[0].ruleRevision, "fixture-v1");
  assert.equal(
    parseScenario(JSON.stringify(scenario), "sale").annualTaxableIncome,
    "1000000",
  );
  const link = scenarioUrl("https://sellbuyit.vercel.app", "sale", inputs);
  const loaded = parseScenarioFragment(new URL(link).hash, "sale");
  assert.equal(loaded.buyPrice, "281.80");
  for (const field of [
    "annualTaxableIncome",
    "ltcgUsed",
    "transactionDate",
    "purchaseDate",
    "actualBuyCharges",
    "eligibleShortLoss",
    "targetValue",
    "dpCategory",
    "shortQuantity",
  ])
    assert.ok(!Object.hasOwn(loaded, field));
  assert.throws(() => parseScenario(JSON.stringify(scenario), "maximum"));
  assert.throws(() => parseScenarioFragment("#scenario=%", "sale"));
  assert.throws(() => parseScenario("x".repeat(100001), "sale"));
  assert.throws(() =>
    parseScenarioFragment("#scenario=" + "x".repeat(4001), "sale"),
  );
  const poison = JSON.parse(
    '{"format":"SellBuyIt scenario","version":1,"kind":"sale","inputs":{"quantity":"100","__proto__":{"polluted":true},"result":{"netProfit":"999"}}}',
  );
  const clean = parseScenario(JSON.stringify(poison), "sale");
  assert.deepEqual(clean, { quantity: "100" });
  assert.equal({}.polluted, undefined);
});
test("Stage 6 planning scenario limits and FIFO report retain allocation detail", async () => {
  const { makeScenario, parseScenario } =
    await import("../../src/reports/scenario.js");
  const { makeReport, reportTime, reportCsv } =
    await import("../../src/reports/reportModel.js");
  const lot = {
    acquisitionDate: "2025-01-10",
    creditDate: "2025-01-13",
    quantity: "40",
    buyValue: "4000",
    buyCharges: "10",
    deductibleBuyCharges: "5",
  };
  const input = {
    mode: "wait",
    lots: [lot],
    context: { ltcgUsed: "0" },
    futureContext: { ltcgUsed: "1000" },
    futureDate: "2026-12-01",
    futurePrice: "120",
    quantity: "20",
  };
  const saved = makeScenario("planning", input, reportTime());
  assert.deepEqual(parseScenario(JSON.stringify(saved), "planning"), input);
  assert.throws(() =>
    makeScenario(
      "planning",
      { ...input, lots: Array(31).fill(lot) },
      reportTime(),
    ),
  );
  assert.throws(() =>
    makeScenario(
      "planning",
      { ...input, lots: [{ ...lot, acquisitionDate: "2026-02-30" }] },
      reportTime(),
    ),
  );
  const csv = reportCsv(
    makeReport({
      kind: "wait",
      data: {
        current: {
          allocation: [
            {
              ...lot,
              index: 0,
              sold: 20,
              remaining: 20,
              saleValue: "2400.00",
              sellDeductible: "2.01",
              capitalGain: "391.99",
            },
          ],
        },
      },
    }),
  );
  for (const amount of ["₹2400.00", "₹2.01", "₹391.99"])
    assert.ok(csv.includes(amount));
});
test("Stage 6 export controls preserve privacy and are scoped to report printing", () => {
  const actions = read("src/reports/ReportActions.jsx"),
    restore = read("src/reports/ScenarioRestore.jsx"),
    style = read("src/styles/reports.css");
  assert.match(actions, /\[selected,\s*setSelected\]\s*=\s*useState\(\[\]\)/);
  assert.match(
    actions,
    /\[includeInputs,\s*setIncludeInputs\]\s*=\s*useState\(false\)/,
  );
  assert.match(actions, /globalThis\.print\(\)/);
  assert.match(style, /body\.sbi-printing > #root/);
  assert.match(read("src/styles/calculator-layout.css"), /font-size:\s*18px/);
  assert.doesNotMatch(
    actions + restore,
    /fetch\(|localStorage|dangerouslySetInnerHTML/,
  );
  assert.match(restore, /onApply\(candidate\.inputs/);
  for (const page of [
    "CalculatorPage",
    "PlanningPage",
    "ComparisonPage",
    "EducationPage",
  ])
    assert.match(read(`src/pages/${page}.jsx`), /<ReportActions/);
});

// Stage 7 review calculations reuse API results and compare integer paise.
import {
  moneyReview,
  toPaise,
  moneyText,
  reconcileRows,
  statementRows,
  comparePurchasingPower,
  calendarEvent,
  validReminderDate,
} from "../../src/utils/tradeReview.js";
const reviewFixture = {
  values: {
    buyValue: "10000.00",
    sellValue: "12000.00",
    acquisitionCost: "10010.00",
    grossProfit: "2000.00",
    profitBeforeTax: "1970.00",
  },
  charges: {
    buyTotal: "10.00",
    sellTotal: "20.00",
    total: "30.00",
    items: [
      { name: "Brokerage - buy", side: "buy", amount: "0.00" },
      { name: "Brokerage - sell", side: "sell", amount: "0.00" },
      { name: "STT - buy", side: "buy", amount: "10.00" },
      { name: "STT - sell", side: "sell", amount: "20.00" },
    ],
  },
  tax: { totalTax: "400.00" },
  result: {
    brokerProceeds: "11980.00",
    afterTaxProceeds: "11580.00",
    netProfit: "1570.00",
  },
};
test("Stage 7: money flow reconciles exact amounts and zero brokerage still has costs", () => {
  const r = moneyReview(reviewFixture);
  assert.equal(r.reconciles, true);
  assert.equal(r.net, "1570.00");
  assert.equal(r.feesPercent, "0.30");
  assert.equal(r.feesShareOfGross, "1.50");
  assert.equal(r.brokerage, "0.00");
  assert.equal(r.otherFees, "30.00");
  assert.ok(Math.abs(r.flow.reduce((a, b) => a + b, 0) - 100) < 1e-9);
  const actual = {
    ...reviewFixture,
    charges: {
      ...reviewFixture.charges,
      items: reviewFixture.charges.items.slice(1),
    },
  };
  assert.equal(moneyReview(actual).brokerage, null);
  const mismatch = {
    ...reviewFixture,
    result: { ...reviewFixture.result, netProfit: "1570.01" },
  };
  assert.equal(moneyReview(mismatch).reconciles, false);
});
test("Stage 7: loss and negative proceeds do not get misleading gross-profit shares or charts", () => {
  const loss = {
    ...reviewFixture,
    values: {
      buyValue: "10000.00",
      sellValue: "1.00",
      acquisitionCost: "10010.00",
      grossProfit: "-9999.00",
    },
    tax: { totalTax: "0.00" },
    result: {
      brokerProceeds: "-19.00",
      afterTaxProceeds: "-19.00",
      netProfit: "-10029.00",
    },
  };
  const r = moneyReview(loss);
  assert.equal(r.reconciles, true);
  assert.equal(r.flow, null);
  assert.equal(r.feesShareOfGross, null);
});
test("Stage 7: partial reconciliation excludes blanks, accepts zero and reports exact differences", () => {
  const rows = statementRows(reviewFixture);
  const check = reconcileRows(rows, {
    "fee-0": "0",
    "fee-1": "",
    "fee-2": "10.01",
    "fee-3": "-1",
  });
  assert.equal(check.count, 2);
  assert.equal(check.invalid, 1);
  assert.equal(check.complete, false);
  assert.equal(check.expected, "10.00");
  assert.equal(check.actual, "10.01");
  assert.equal(check.difference, "0.01");
  assert.equal(check.details[0].status, "Matches estimate");
  assert.equal(check.details[1].status, "Not entered");
  assert.equal(check.details[2].status, "Different - review");
  assert.equal(toPaise("1e2"), null);
  assert.equal(toPaise("0.001"), null);
  assert.equal(moneyText(toPaise("-1.02", true)), "-1.02");
});
test("Stage 7: purchasing power uses explicit bounded assumptions only", () => {
  assert.deepEqual(
    comparePurchasingPower("1000.00", "1100.00", "12", "10", "10"),
    {
      realProceeds: "1000.00",
      realProfit: "0.00",
      alternative: "1100.00",
      difference: "0.00",
    },
  );
  for (const args of [
    ["1000", "1100", "", "10", "10"],
    ["1000", "1100", "361", "10", "10"],
    ["1000", "1100", "12", "31", "10"],
    ["1000", "1100", "12", "10", "51"],
    ["1000", "-1", "12", "10", "10"],
  ])
    assert.equal(comparePurchasingPower(...args), null);
});
test("Stage 7: calendar validates real dates and creates generic all-day events", () => {
  assert.equal(validReminderDate("2028-02-29"), true);
  assert.equal(validReminderDate("2027-02-29"), false);
  assert.equal(validReminderDate("2026-11-27\n"), false);
  const ics = calendarEvent(
    "2028-02-29",
    "Review trade",
    new Date("2026-11-27T00:00:00Z"),
  );
  assert.match(ics, /DTSTART;VALUE=DATE:20280229\r\n/);
  assert.match(ics, /DTSTAMP:20261127T000000Z/);
  assert.match(ics, /SUMMARY:SellBuyIt - Review trade/);
  assert.doesNotMatch(ics, /VALARM|₹|PAN/);
  assert.throws(() => calendarEvent("2026-11-27", "Injected\r\nSUMMARY:bad"));
  assert.ok(ics.split("\r\n").every((line) => line.length <= 75));
});
test("Stage 7: review is result-only, private, translated and mobile-friendly", () => {
  const components =
    read("src/components/TradeReview.jsx") +
    read("src/components/CalendarReminder.jsx");
  assert.doesNotMatch(
    components,
    /fetch\(|localStorage|sessionStorage|dangerouslySetInnerHTML/,
  );
  assert.match(read("src/components/Results.jsx"), /<TradeReview/);
  assert.match(read("src/pages/PlanningPage.jsx"), /remaining\s*>\s*0/);
  assert.match(read("src/styles/calculator-layout.css"), /font-size:\s*18px/);
  assert.match(read("src/locales/messages.js"), /\.\.\.reviewMessages/);
  assert.match(read("src/content/policies.js"), /Manual statement amounts/);
});
