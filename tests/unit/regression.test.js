// Run from the project root: npm test
// Run only this file: npm exec -- vitest run tests/unit/regression.test.js
import { describe, expect, it } from "vitest";
import { calculateSale, solvePrice, solveMaximumBuyForReturn } from "../../server/calculators/engine.js";
import { saleSchema } from "../../server/validation.js";
import { ruleForDate } from "../../server/rules/marketRules.js";
import { BSE_CATEGORIES } from "../../src/utils/bseCategories.js";
import handler from "../../api/calculations/[calculation].js";
import health from "../../api/health.js";

const base = {
  broker: "zerodha", exchange: "NSE", bseGroup: "standard375",
  holdingType: "short", quantity: 97, buyPrice: "281.80", sellPrice: "290",
  transactionDate: "2026-10-08", dpCategory: "male", buyOrders: 1,
  sellOrders: 1, ltcgUsed: "0",
};
const charge = (result, name) => result.charges.items.find((item) => item.name === name);

function invoke(fn, req) {
  const result = { status: 200, headers: {}, body: undefined };
  const res = {
    setHeader(key, value) { result.headers[key] = value; },
    status(code) { result.status = code; return this; },
    json(body) { result.body = body; return this; },
  };
  fn(req, res);
  return result;
}
const request = (calculation, body = base, method = "POST") =>
  invoke(handler, { method, query: { calculation }, body });

describe("financial regression coverage (configured rules, not a legal rate audit)", () => {
  it.each(BSE_CATEGORIES.map(([id]) => [id]))("accepts BSE dropdown category %s", (bseGroup) => {
    const input = { ...base, exchange: "BSE", bseGroup };
    expect(saleSchema.safeParse(input).success).toBe(true);
    const result = calculateSale(input);
    const expectedRate = ruleForDate(base.transactionDate).exchanges.BSE.categories[bseGroup].rate;
    expect(charge(result, "Exchange transaction charges - buy").rate).toBe(expectedRate);
    expect(request("sale", input).status).toBe(200);
  });
  it("keeps legacy BSE A group compatible with the category selector", () => {
    const first = calculateSale({ ...base, exchange: "BSE", bseGroup: "A" });
    const second = calculateSale({ ...base, exchange: "BSE", bseGroup: "standard375" });
    expect(first.charges).toEqual(second.charges);
    expect(first.result).toEqual(second.result);
  });
  it.each(["zerodha", "groww", "upstox", "angelone"])("returns valid amounts for %s", (broker) => {
    const result = calculateSale({ ...base, broker });
    expect(Number(result.charges.total)).toBeGreaterThan(0);
    expect(result.result.netProfit).toMatch(/^-?\d+\.\d{2}$/);
    expect(Number(result.result.netProfit)).toBeLessThan(Number(result.values.grossProfit));
  });
  it("does not charge capital gains tax on a loss", () => {
    const result = calculateSale({ ...base, sellPrice: "200" });
    expect(Number(result.result.netProfit)).toBeLessThan(0);
    expect(result.tax.totalTax).toBe("0.00");
  });
  it("equal buy and sell prices still incur trade charges", () => {
    const result = calculateSale({ ...base, sellPrice: base.buyPrice });
    expect(result.values.grossProfit).toBe("0.00");
    expect(Number(result.result.netProfit)).toBeLessThan(0);
  });
  it("uses remaining LTCG allowance and taxes gains when it is exhausted", () => {
    const input = { ...base, holdingType: "long" };
    expect(calculateSale(input).tax.ltcgTax).toBe("0.00");
    expect(Number(calculateSale({ ...input, ltcgUsed: "125000" }).tax.ltcgTax)).toBeGreaterThan(0);
  });
  it("honors the configured effective-date boundary", () => {
    expect(() => calculateSale({ ...base, transactionDate: "2026-02-28" })).toThrow(/rules configured/);
    expect(calculateSale({ ...base, transactionDate: "2026-03-01" }).transaction.ruleSet).toBe("equity-delivery-2026-03");
  });
  it("rejects negative target profit and zero target return", () => {
    expect(() => solvePrice(base, "-1", "sell")).toThrow();
    expect(() => solveMaximumBuyForReturn(base, 0)).toThrow();
  });
});

describe("server request validation", () => {
  it("accepts valid form values and rejects malformed ones", () => {
    expect(saleSchema.safeParse({ ...base, quantity: "97" }).success).toBe(true);
    for (const invalid of [{ quantity: "0" }, { buyPrice: "-1" }, { broker: "unknown" }, { transactionDate: "not-a-date" }, { ltcgUsed: "125001" }, { exchange: "BSE", bseGroup: undefined }]) {
      expect(saleSchema.safeParse({ ...base, ...invalid }).success).toBe(false);
    }
  });
  it("requires both quantities for mixed holdings", () => {
    expect(saleSchema.safeParse({ ...base, holdingType: "mixed", shortQuantity: 40, longQuantity: 60 }).success).toBe(true);
    expect(saleSchema.safeParse({ ...base, holdingType: "mixed", shortQuantity: 40 }).success).toBe(false);
  });
});

describe("production Vercel API handler contract", () => {
  it("returns a sale result and prevents HTTP caching", () => {
    const response = request("sale");
    expect(response.status).toBe(200);
    expect(response.headers["Cache-Control"]).toBe("no-store");
    expect(response.body.success).toBe(true);
    expect(response.body.data.result.breakEvenPrice).toMatch(/^\d+\.\d{2}$/);
  });
  it("handles target amount, target percentage and maximum buy", () => {
    const amount = request("target-profit", { ...base, targetType: "amount", targetValue: "500" });
    const percent = request("target-profit", { ...base, targetType: "percentage", targetValue: "5" });
    const maximum = request("maximum-buy-price", { ...base, targetPercent: "5" });
    for (const response of [amount, percent, maximum]) {
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Number(response.body.data.price)).toBeGreaterThan(0);
    }
    expect(Number(amount.body.data.calculation.result.netProfit)).toBeGreaterThanOrEqual(500);
    expect(Number(percent.body.data.calculation.result.returnPercentage)).toBeGreaterThanOrEqual(5);
    expect(Number(maximum.body.data.calculation.result.returnPercentage)).toBeGreaterThanOrEqual(5);
  });
  it("returns field errors for invalid input and a safe error for unsupported dates", () => {
    const bad = request("sale", { ...base, quantity: 0 });
    expect(bad.status).toBe(400);
    expect(bad.body.error.fields.quantity).toBeDefined();
    const date = request("sale", { ...base, transactionDate: "2026-02-28" });
    expect(date.status).toBe(422);
    expect(date.body.error.code).toBe("CALCULATION_UNAVAILABLE");
  });
  it("rejects unsupported routes and methods", () => {
    expect(request("missing").status).toBe(404);
    const wrongMethod = request("sale", base, "GET");
    expect(wrongMethod.status).toBe(405);
    expect(wrongMethod.headers.Allow).toBe("POST");
  });
  it("reports health and rejects invalid health methods", () => {
    expect(invoke(health, { method: "GET" }).body).toEqual({ success: true, data: { status: "ok" } });
    expect(invoke(health, { method: "POST" }).status).toBe(405);
  });
});
