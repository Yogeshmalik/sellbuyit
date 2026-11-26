// Project root: npm test; only this suite: npm exec -- vitest run tests/unit/stage5-planning.test.js
import { describe, it, expect } from "vitest";
import { planningSchema } from "../../server/validation.js";
import { planTrade, allocateLots } from "../../server/calculators/planning.js";
import { D } from "../../server/calculators/money.js";
import { calculateSale } from "../../server/calculators/engine.js";
import handler from "../../api/calculations/[calculation].js";
const context = { ltcgUsed: "0" };
const old = {
  acquisitionDate: "2025-01-01",
  creditDate: "2025-01-02",
  quantity: 40,
  buyValue: "4000",
  buyCharges: "10",
  deductibleBuyCharges: "6",
};
const recent = {
  acquisitionDate: "2026-06-01",
  creditDate: "2026-06-02",
  quantity: 60,
  buyValue: "7200",
  buyCharges: "20",
  deductibleBuyCharges: "12",
};
const base = {
  mode: "fifo",
  transactionDate: "2026-11-27",
  broker: "zerodha",
  exchange: "NSE",
  dpCategory: "male",
  sellOrders: 1,
  context,
  lots: [recent, old],
  quantity: 70,
  sellPrice: "150",
};
const run = (overrides = {}) =>
  planTrade(planningSchema.parse({ ...base, ...overrides }));
describe("Stage 5 planning", () => {
  it("allocates FIFO by demat credit order and reconciles all money", () => {
    const { allocation, calculation: c } = run().current;
    expect(
      allocation.map((l) => [l.index, l.sold, l.remaining, l.holding]),
    ).toEqual([
      [1, 40, 0, "long"],
      [0, 30, 30, "short"],
    ]);
    expect(c.values.buyValue).toBe("7600.00");
    expect(c.charges.buyTotal).toBe("20.00");
    expect(c.values.acquisitionCost).toBe("7620.00");
    expect(c.charges.items.filter((i) => i.name === "DP charges")).toHaveLength(
      1,
    );
    expect(
      D(c.tax.stcg)
        .plus(c.tax.ltcg)
        .eq(allocation.reduce((n, l) => n.plus(l.capitalGain || 0), D(0))),
    ).toBe(true);
    expect(
      D(c.result.brokerProceeds)
        .minus(c.tax.totalTax)
        .minus(c.values.acquisitionCost)
        .toFixed(2),
    ).toBe(c.result.netProfit);
  });
  it("matches standard calculation for one ordinary lot with actual expenses", () => {
    const c = run({ lots: [recent], quantity: 60 }).current.calculation;
    const expected = calculateSale({
      broker: "zerodha",
      exchange: "NSE",
      dpCategory: "male",
      transactionDate: base.transactionDate,
      holdingType: "short",
      quantity: 60,
      buyPrice: "120",
      sellPrice: "150",
      buyOrders: 1,
      sellOrders: 1,
      actualBuyCharges: "20",
      deductibleBuyCharges: "12",
      ltcgUsed: "0",
    });
    expect(c.result).toEqual(expected.result);
    expect(c.tax.totalTax).toEqual(expected.tax.totalTax);
    expect(c.charges).toEqual(expected.charges);
  });
  it("preserves supplied adjusted tax basis separately from cash cost", () => {
    const result = run({
      lots: [{ ...old, taxBasis: "5000" }],
      quantity: 20,
    }).current;
    expect(result.calculation.values.buyValue).toBe("2000.00");
    expect(result.calculation.tax.groups[0].taxBasis).toBe("2500.00");
  });
  it("handles zero-cost shares without Infinity or fake returns", () => {
    const c = run({
      lots: [
        { ...old, buyValue: "0", buyCharges: "0", deductibleBuyCharges: "0" },
      ],
      quantity: 10,
    }).current.calculation;
    expect(c.values.acquisitionCost).toBe("0.00");
    expect(c.result.returnPercentage).toBeNull();
  });
  it("handles exactly 12 months and one day later", () => {
    expect(allocateLots([old], 1, "2026-01-01")[0].holding).toBe("short");
    expect(allocateLots([old], 1, "2026-01-02")[0].holding).toBe("long");
  });
  it("compares independent sale scenarios and verifies future price target", () => {
    const r = run({
      mode: "wait",
      futureDate: "2027-06-02",
      futurePrice: "150",
      futureContext: context,
      tickSize: "0.05",
    });
    expect(r.future.allocation.every((l) => l.holding === "long")).toBe(true);
    expect(r.sameTaxYear).toBe(false);
    expect(r.equivalent).not.toBeNull();
    expect(
      D(r.equivalent.result.calculation.result.netProfit).gte(
        r.current.calculation.result.netProfit,
      ),
    ).toBe(true);
    expect(D(r.equivalent.price).mod("0.05").isZero()).toBe(true);
  });
  it("evaluates every requested price using FIFO", () => {
    const r = run({ mode: "prices", prices: ["100", "150", "200"] });
    expect(r.rows.map((x) => x.price)).toEqual(["100", "150", "200"]);
    expect(r.rows[1].calculation.result).toEqual(
      run().current.calculation.result,
    );
  });
  it("verifies required sale quantity for cash and recovery", () => {
    const r = run({ mode: "cash", cashTarget: "5000" });
    expect(r.found).not.toBeNull();
    expect(
      D(r.found.result.calculation.result.afterTaxProceeds).gte("5000"),
    ).toBe(true);
    const recovery = run({ mode: "recover", sellPrice: "300" });
    expect(
      D(recovery.found.result.calculation.result.afterTaxProceeds).gte(
        recovery.target,
      ),
    ).toBe(true);
  });
  it("returns no candidate rather than inventing proceeds", () =>
    expect(run({ mode: "cash", cashTarget: "1000000" }).found).toBeNull());
  it("averaging includes purchase fees and excludes fictitious sale fees", () => {
    const r = run({ mode: "average", newQuantity: 20, newPrice: "100" });
    expect(r.combinedQuantity).toBe(120);
    expect(r.purchase.items.every((i) => i.side === "buy")).toBe(true);
    expect(D(r.existingCost).plus(r.purchase.total).toFixed(2)).toBe(
      r.combinedCost,
    );
  });
  it("annual estimate uses a single threshold and eligible losses", () => {
    const r = run({
      mode: "annual",
      lots: [],
      shortGain: "10000",
      longGain: "150000",
      context: {
        ltcgUsed: "0",
        eligibleShortLoss: "1000",
        eligibleLongLoss: "5000",
      },
    });
    expect(r.tax.taxableStcg).toBe("9000.00");
    expect(r.tax.taxableLtcg).toBe("20000.00");
    expect(r.tax.totalTax).toBe("4472.00");
  });
  it("break-even candidate is verified and uses the requested tick grid", () => {
    const r = run({ mode: "break-even", tickSize: "0.05" });
    expect(D(r.breakEven.result.calculation.result.netProfit).gte(0)).toBe(
      true,
    );
    expect(D(r.breakEven.price).mod("0.05").isZero()).toBe(true);
  });
  it("repurchase uses a separate later purchase and shows cash remaining", () => {
    const r = run({
      mode: "repurchase",
      newDate: "2026-11-30",
      newQuantity: 20,
      newPrice: "100",
    });
    expect(r.sharesAfter).toBe(50);
    expect(
      D(r.current.calculation.result.brokerProceeds)
        .minus(r.purchase.total)
        .toFixed(2),
    ).toBe(r.cashRemaining);
  });
  it.each([
    { quantity: 101 },
    { lots: [] },
    { lots: [{ ...old, creditDate: "2027-01-01" }] },
    { lots: [{ ...old, deductibleBuyCharges: "11" }] },
    { mode: "prices", prices: Array(16).fill("100") },
    {
      mode: "wait",
      futureDate: base.transactionDate,
      futurePrice: "150",
      futureContext: context,
    },
    {
      mode: "repurchase",
      newDate: base.transactionDate,
      newQuantity: 1,
      newPrice: "100",
    },
    {
      mode: "annual",
      shortGain: "100",
      longGain: "100",
      context: { ltcgUsed: "1" },
    },
  ])("rejects invalid scenario %o", (overrides) =>
    expect(planningSchema.safeParse({ ...base, ...overrides }).success).toBe(
      false,
    ),
  );
  it("shares the Vercel API envelope and no-store", () => {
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
        query: { calculation: "planning" },
        body: base,
        headers: { "content-type": "application/json" },
      },
      res,
    );
    expect(record.status).toBe(200);
    expect(record.headers["Cache-Control"]).toBe("no-store");
    expect(record.body.data.mode).toBe("fifo");
  });
});
