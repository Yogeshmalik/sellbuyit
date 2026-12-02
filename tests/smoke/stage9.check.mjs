// Run from the root: npm run test:smoke (no installed dependencies required).
import test from "node:test";
import assert from "node:assert/strict";
import { effectiveTradeInputs } from "../../src/utils/calculatorHelpers.js";
import { initial } from "../../src/utils/initialValues.js";
import {
  validDate,
  firstLongTermDate,
  fifoOrder,
} from "../../server/calculators/planningDates.js";
import { reconcileRows } from "../../src/utils/tradeReview.js";
import {
  ruleForDate,
  bseTransactionRate,
  taxReference,
} from "../../server/rules/marketRules.js";
import { translate } from "../../src/locales/translate.js";

test("simple mode does not apply hidden custom fees, losses, order counts or tax settings", () => {
  const custom = {
    ...initial,
    buyOrders: "3",
    sellOrders: "2",
    annualTaxableIncome: "7500000",
    ltcgUsed: "125000",
    purchaseDate: "2024-01-01",
    actualBuyCharges: "30",
    deductibleBuyCharges: "10",
    eligibleShortLoss: "100",
    eligibleLongLoss: "500",
    basicExemptionShort: "1200",
    basicExemptionLong: "200",
    tickSize: "0.05",
    buyPrice: "123",
  };
  const simple = effectiveTradeInputs(custom, false);
  for (const field of [
    "buyOrders",
    "sellOrders",
    "annualTaxableIncome",
    "ltcgUsed",
    "purchaseDate",
    "actualBuyCharges",
    "deductibleBuyCharges",
    "eligibleShortLoss",
    "eligibleLongLoss",
    "basicExemptionShort",
    "basicExemptionLong",
    "tickSize",
  ])
    assert.equal(simple[field], initial[field]);
  assert.equal(simple.buyPrice, "123");
  assert.deepEqual(effectiveTradeInputs(custom, true), custom);
  assert.equal(custom.buyOrders, "3");
});
test("date utilities reject impossible calendar dates and agree on leap-year eligibility", () => {
  assert.equal(validDate("2026-02-29"), false);
  assert.equal(validDate("2024-02-29"), true);
  assert.equal(validDate("2026-04-31"), false);
  assert.equal(validDate("2026-1-01"), false);
  assert.throws(
    () => firstLongTermDate("2026-02-30"),
    /valid acquisition date/,
  );
  assert.equal(firstLongTermDate("2024-02-29"), "2025-03-01");
  assert.equal(firstLongTermDate("2025-12-31"), "2027-01-01");
  assert.deepEqual(
    fifoOrder([
      { creditDate: "2025-01-03" },
      { creditDate: "2025-01-01" },
      { creditDate: "2025-01-01" },
    ]).map((x) => x.index),
    [1, 2, 0],
  );
});
test("manual statement reconciliation isolates buy and sell differences, blanks and invalid entries", () => {
  const rows = [
    { id: "buy", side: "buy", expected: "10.00" },
    { id: "sell", side: "sell", expected: "20.00" },
    { id: "blank", side: "sell", expected: "4.00" },
    { id: "invalid", side: "buy", expected: "2.00" },
  ];
  const result = reconcileRows(rows, {
    buy: "9.99",
    sell: "20.01",
    invalid: "oops",
  });
  assert.equal(result.count, 2);
  assert.equal(result.invalid, 1);
  assert.equal(result.complete, false);
  assert.equal(result.difference, "0.00");
  assert.deepEqual(result.bySide.buy, {
    count: 1,
    expected: "10.00",
    actual: "9.99",
    difference: "-0.01",
  });
  assert.deepEqual(result.bySide.sell, {
    count: 1,
    expected: "20.00",
    actual: "20.01",
    difference: "0.01",
  });
});
test("reviewed rates and tax law transition preserve supported boundaries", () => {
  const r = ruleForDate("2026-12-02");
  assert.equal(r.sttRate, "0.001");
  assert.equal(r.stampDutyRate, "0.00015");
  assert.equal(r.sebiRate, "0.000001");
  assert.equal(r.gstRate, "0.18");
  assert.equal(r.tax.stcgRate, "0.20");
  assert.equal(r.tax.ltcgRate, "0.125");
  assert.equal(r.tax.ltcgExemption, "125000");
  assert.equal(r.exchanges.NSE.transactionRate, "0.000030699");
  assert.equal(r.exchanges.NSE.ipftRate, "0.000000001");
  assert.equal(bseTransactionRate(r, "A"), "0.0000375");
  assert.equal(bseTransactionRate(r, "P"), undefined);
  assert.equal(bseTransactionRate(r, "ZP"), undefined);
  assert.equal(bseTransactionRate(r, "E"), undefined);
  assert.throws(() => ruleForDate("2026-02-28"), /configured/);
  assert.match(taxReference("2026-03-31").name, /112A/);
  assert.match(taxReference("2026-04-01").name, /198/);
});
test("new simple-mode and reconciliation messages have both translations", () => {
  for (const key of [
    "Simple mode assumes one buy and one sell order, the full unused LTCG allowance and no extra tax adjustments. Open advanced inputs to use your own values.",
    "Enter the number of long-term shares sold. The annual qualifying LTCG allowance may apply.",
    "Purchase charge difference",
    "Sale charge difference",
  ]) {
    for (const language of ["hi", "hinglish"])
      assert.notEqual(translate(language, key), key);
  }
});
