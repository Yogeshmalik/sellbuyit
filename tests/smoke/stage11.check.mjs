// Project root: npm run test:smoke
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { clearRetiredScenarioData } from "../../src/utils/retiredScenarioData.js";
const read = (path) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
test("Stage 11 retired modules and styles are absent", () => {
  for (const path of [
    "src/components/ScenarioHistory.jsx",
    "src/utils/scenarioHistory.js",
    "src/reports/ScenarioRestore.jsx",
    "src/reports/scenario.js",
    "src/components/TradeInsights.jsx",
    "src/styles/trade-insights.css",
  ])
    assert.equal(
      existsSync(new URL(`../../${path}`, import.meta.url)),
      false,
      path,
    );
  assert.doesNotMatch(read("src/styles.css"), /trade-insights/);
  assert.match(read("src/main.jsx"), /clearRetiredScenarioData\(\)/);
});
test("Stage 11 old fragments are discarded without reading their contents; other fragments stay", () => {
  const old = Object.fromEntries(
    ["location", "history"].map((k) => [
      k,
      Object.getOwnPropertyDescriptor(globalThis, k),
    ]),
  );
  const calls = [];
  try {
    Object.defineProperty(globalThis, "location", {
      configurable: true,
      value: {
        hash: "#scenario=malformed",
        pathname: "/calculator",
        search: "?x=1",
      },
    });
    Object.defineProperty(globalThis, "history", {
      configurable: true,
      value: { state: { idx: 1 }, replaceState: (...args) => calls.push(args) },
    });
    clearRetiredScenarioData();
    assert.deepEqual(calls, [[{ idx: 1 }, "", "/calculator?x=1"]]);
    globalThis.location.hash = "#charges";
    clearRetiredScenarioData();
    assert.equal(calls.length, 1);
  } finally {
    for (const [key, descriptor] of Object.entries(old)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
test("Stage 11 main result retains warnings, totals, full breakdown and one explanation", () => {
  const results = read("src/components/Results.jsx"),
    review = read("src/components/TradeReview.jsx");
  assert.match(results, /transaction\.warnings/);
  for (const amount of [
    "netProfit",
    "brokerProceeds",
    "afterTaxProceeds",
    "totalTax",
    "charges.total",
    "breakEvenPrice",
  ])
    assert.ok(results.includes(amount), amount);
  assert.match(results, /<details className="audit result-breakdown">/);
  assert.match(results, /<ResultRows calculation=\{calculation\}/);
  assert.match(results, /transaction\.sources/);
  assert.equal((results.match(/<TradeReview /g) || []).length, 1);
  assert.doesNotMatch(results, /TradeInsights/);
  assert.match(review, /<details className="trade-review"/);
  assert.match(review, /<summary>\{t\("Explain my result"\)\}<\/summary>/);
  assert.match(review, /<summary>\{t\("Advanced tools"\)\}<\/summary>/);
  for (const name of ["StatementCheck", "PurchasingPower", "CalendarReminder"])
    assert.match(review, new RegExp(`<${name}`));
});
test("Stage 11 retains local memory, native print, CSV, and privacy-controlled PNG", () => {
  const page = read("src/pages/CalculatorPage.jsx"),
    actions = read("src/reports/ReportActions.jsx");
  assert.match(page, /toggleRememberInputs/);
  assert.match(actions, /Print \/ Save as PDF/);
  assert.match(actions, /Download CSV/);
  assert.match(actions, /<details className="report-image-options">/);
  assert.match(actions, /selected.includes\(label\)/);
  assert.match(actions, /nav.canShare/);
  assert.doesNotMatch(
    actions,
    /scenarioKind|scenarioUrl|makeScenario|clipboard/,
  );
});
