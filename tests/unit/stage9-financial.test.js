// Run from project root: npm test; this file only: npm exec -- vitest run tests/unit/stage9-financial.test.js
import { describe, expect, it } from "vitest";
import {
  calculateSale,
  holdingForDates,
  solvePrice,
  solveMaximumBuyForReturn,
} from "../../server/calculators/engine.js";
import { D } from "../../server/calculators/money.js";
import { allocateLots } from "../../server/calculators/planning.js";
import { calculateBrokerage } from "../../server/calculators/charges.js";
import { BROKERS } from "../../server/brokers/brokerRules.js";
import { schemaForCalculation } from "../../server/validation.js";
const base = {
  broker: "zerodha",
  exchange: "NSE",
  holdingType: "short",
  quantity: 100,
  buyPrice: "100",
  sellPrice: "120",
  transactionDate: "2026-12-02",
  dpCategory: "male",
  buyOrders: 1,
  sellOrders: 1,
  ltcgUsed: "0",
};
describe("Stage 9 financial invariants", () => {
  it("reconciles a hand-derived standard delivery fixture", () => {
    const c = calculateSale(base);
    // Buy: STT 10, stamp 1.50, exchange .31, SEBI .01, GST .06 = 11.88.
    // Sell: STT 12, exchange .37, SEBI .01, DP 13, GST 2.41 = 27.79.
    // Deductible expenses 17.67; taxable gain 1982.33; tax 396.47 + cess 15.86.
    expect(c.charges.buyTotal).toBe("11.88");
    expect(c.charges.sellTotal).toBe("27.79");
    expect(c.values.acquisitionCost).toBe("10011.88");
    expect(c.result.brokerProceeds).toBe("11972.21");
    expect(c.tax.stcg).toBe("1982.33");
    expect(c.tax.totalTax).toBe("412.33");
    expect(c.result.netProfit).toBe("1548.00");
  });
  it("checks brokerage minimums, caps and order splits", () => {
    expect(calculateBrokerage("100", 1, BROKERS.groww).toFixed(2)).toBe("2.50");
    expect(calculateBrokerage("5000", 1, BROKERS.groww).toFixed(2)).toBe(
      "5.00",
    );
    expect(calculateBrokerage("100000", 2, BROKERS.groww).toFixed(2)).toBe(
      "40.00",
    );
    expect(calculateBrokerage("10000", 1, BROKERS.fyers).toFixed(2)).toBe(
      "20.00",
    );
  });
  it("reconciles every supported broker, holding type and exchange", () => {
    for (const broker of Object.keys(BROKERS))
      for (const exchange of ["NSE", "BSE"])
        for (const holdingType of ["short", "long", "mixed"]) {
          const c = calculateSale({
            ...base,
            broker,
            exchange,
            bseGroup: "standard375",
            holdingType,
            shortQuantity: 30,
            longQuantity: 70,
          });
          const sum = c.charges.items.reduce(
            (total, row) => total.plus(row.amount),
            D(0),
          );
          expect(sum.eq(c.charges.total)).toBe(true);
          expect(
            D(c.values.buyValue)
              .plus(c.charges.buyTotal)
              .eq(c.values.acquisitionCost),
          ).toBe(true);
          expect(
            D(c.values.sellValue)
              .minus(c.charges.sellTotal)
              .eq(c.result.brokerProceeds),
          ).toBe(true);
          expect(
            D(c.result.brokerProceeds)
              .minus(c.tax.totalTax)
              .minus(c.values.acquisitionCost)
              .eq(c.result.netProfit),
          ).toBe(true);
          expect(D(c.tax.totalTax).gte(0)).toBe(true);
        }
  });
  it("rejects impossible direct-engine dates and order counts", () => {
    expect(() =>
      calculateSale({ ...base, transactionDate: "2026-04-31" }),
    ).toThrow(/valid transaction date/);
    expect(() => calculateSale({ ...base, sellOrders: 101 })).toThrow(/orders/);
    expect(() => holdingForDates("2025-02-30", "2026-03-01")).toThrow(/valid/);
    expect(holdingForDates("2024-02-29", "2025-03-01")).toBe("long");
  });
  it("validates active-only quantities after clearing or switching modes", () => {
    expect(schemaForCalculation("sale").safeParse(base).success).toBe(true);
    expect(
      schemaForCalculation("sale").safeParse({
        ...base,
        quantity: undefined,
        holdingType: "mixed",
        shortQuantity: 30,
        longQuantity: 70,
      }).success,
    ).toBe(true);
  });
  it("rejects invalid FIFO quantities and impossible date order", () => {
    const lot = {
      acquisitionDate: "2025-01-01",
      creditDate: "2025-01-02",
      quantity: 3,
      buyValue: "100",
      buyCharges: "0.10",
      deductibleBuyCharges: "0.05",
    };
    expect(() => allocateLots([lot], 4, "2026-12-02")).toThrow(/quantity/);
    expect(() => allocateLots([lot], 1, "2025-01-01")).toThrow(/dates/);
    expect(allocateLots([lot], 1, "2026-12-02")[0].buyValue).toBe("33.33");
  });
  it("checks achievable targets on the selected tick grid", () => {
    const input = { ...base, tickSize: "0.05" };
    const sell = solvePrice(input, "500", "sell");
    const buy = solveMaximumBuyForReturn(input, "5");
    expect(D(sell.price).mod("0.05").isZero()).toBe(true);
    expect(D(sell.calculation.result.netProfit).gte(500)).toBe(true);
    expect(
      D(buy.calculation.result.netProfit)
        .times(100)
        .gte(D(buy.calculation.values.acquisitionCost).times(5)),
    ).toBe(true);
  });
});
