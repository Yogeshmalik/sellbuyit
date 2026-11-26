// From the project root: npm test
// Only this suite: npm exec -- vitest run tests/unit/stage4-comparison.test.js
import { describe, expect, it } from "vitest";
import { comparisonSchema } from "../../server/validation.js";
import { compareTrade } from "../../server/calculators/comparison.js";
import { calculateSale } from "../../server/calculators/engine.js";
import { calculateBrokerage } from "../../server/calculators/charges.js";
import { BROKERS } from "../../server/brokers/brokerRules.js";
import { D } from "../../server/calculators/money.js";
import handler from "../../api/calculations/[calculation].js";
const trade = {
  broker: "zerodha",
  exchange: "NSE",
  holdingType: "short",
  quantity: 100,
  buyPrice: "100",
  sellPrice: "120",
  transactionDate: "2026-11-27",
  dpCategory: "male",
  buyOrders: 1,
  sellOrders: 2,
  ltcgUsed: "0",
};
const payload = { trade, bseCategory: "standard375", tradesPerYear: 12 };
const run = (value = payload) => compareTrade(comparisonSchema.parse(value));

describe("Stage 4 comparison", () => {
  it("uses the sale engine for all ten alternatives", () => {
    const result = run();
    expect(result.rows).toHaveLength(10);
    for (const row of result.rows) {
      const expected = calculateSale({
        ...trade,
        broker: row.broker,
        exchange: row.exchange,
        bseGroup: row.exchange === "BSE" ? "standard375" : undefined,
      });
      expect(row.calculation.result).toEqual(expected.result);
      expect(row.calculation.charges).toEqual(expected.charges);
    }
  });
  it("computes annual charges and split difference with decimal arithmetic", () => {
    for (const row of run().rows) {
      expect(row.annualTradingCharges).toBe(
        D(row.calculation.charges.total).times(12).toFixed(2),
      );
      expect(row.splitDifference).toBe(
        D(row.calculation.charges.total)
          .minus(row.singleOrderCharges)
          .toFixed(2),
      );
    }
  });
  it("uses the published FYERS order cap and one daily DP charge", () => {
    expect(calculateBrokerage("1000", 1, BROKERS.fyers).toFixed(2)).toBe(
      "3.00",
    );
    expect(calculateBrokerage("10000", 1, BROKERS.fyers).toFixed(2)).toBe(
      "20.00",
    );
    expect(calculateBrokerage("10000", 2, BROKERS.fyers).toFixed(2)).toBe(
      "30.00",
    );
    const row = run().rows.find(
      (r) => r.broker === "fyers" && r.exchange === "NSE",
    );
    expect(
      row.calculation.charges.items.find((x) => x.name === "DP charges").amount,
    ).toBe("12.50");
  });
  it("uses no BSE assumptions when category is absent", () =>
    expect(
      run({ ...payload, bseCategory: undefined }).rows.every(
        (r) => r.exchange === "NSE",
      ),
    ).toBe(true));
  it("marks earlier FYERS dates unavailable rather than using modern rates", () => {
    const rows = run({
      ...payload,
      trade: { ...trade, transactionDate: "2026-10-08" },
    }).rows;
    expect(rows.filter((r) => r.unavailable).map((r) => r.broker)).toEqual([
      "fyers",
      "fyers",
    ]);
  });
  it.each([
    { tradesPerYear: 3651 },
    { tradesPerYear: 0 },
    { bseCategory: "P" },
    { trade: { ...trade, quantity: 0 } },
    { trade: { ...trade, exchange: "BSE" } },
    { trade: { ...trade, purchaseDate: "2026-05-01" } },
    { trade: { ...trade, actualBuyCharges: "0", deductibleBuyCharges: "0" } },
    { trade: { ...trade, broker: "dhan" } },
  ])("rejects unsupported or unbounded scenarios %o", (value) =>
    expect(comparisonSchema.safeParse({ ...payload, ...value }).success).toBe(
      false,
    ),
  );
  it("preserves shared API envelope and no-store", () => {
    const record = { headers: {} };
    const res = {
      setHeader(k, v) {
        record.headers[k] = v;
      },
      status(code) {
        record.status = code;
        return this;
      },
      json(body) {
        record.body = body;
        return this;
      },
    };
    handler(
      {
        method: "POST",
        query: { calculation: "compare" },
        body: payload,
        headers: { "content-type": "application/json" },
      },
      res,
    );
    expect(record.status).toBe(200);
    expect(record.headers["Cache-Control"]).toBe("no-store");
    expect(record.body.data.rows).toHaveLength(10);
  });
});
