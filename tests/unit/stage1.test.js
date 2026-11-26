// From project root: npm test; this file only: npm exec -- vitest run tests/unit/stage1.test.js
import { describe, expect, it } from "vitest";
import {
  calculateSale,
  enrichSale,
  holdingForDates,
  solvePrice,
  solveTargetReturn,
  solveMaximumBuyForReturn,
} from "../../server/calculators/engine.js";
import { D } from "../../server/calculators/money.js";
import { schemaForCalculation, saleSchema } from "../../server/validation.js";
import {
  taxReference,
  ruleForDate,
  BSE_GROUP_MAPPINGS,
  bseTransactionRate,
} from "../../server/rules/marketRules.js";
import handler from "../../api/calculations/[calculation].js";

const base = {
  broker: "zerodha",
  exchange: "NSE",
  bseGroup: "standard375",
  holdingType: "short",
  quantity: 97,
  buyPrice: "281.80",
  sellPrice: "290",
  transactionDate: "2026-10-08",
  dpCategory: "male",
  buyOrders: 1,
  sellOrders: 1,
  ltcgUsed: "0",
};
const equal = (a, b) => expect(D(a).eq(b)).toBe(true);
const call = (calculation, body, headers = {}) => {
  const record = { status: 200, headers: {} };
  const res = {
    setHeader(k, v) {
      record.headers[k] = v;
    },
    status(n) {
      record.status = n;
      return this;
    },
    json(data) {
      record.body = data;
      return this;
    },
  };
  handler({ method: "POST", query: { calculation }, body, headers }, res);
  return record;
};

describe("stage 1 financial regression fixtures", () => {
  it("separates purchase costs, broker proceeds, tax reserve and profit to the paise", () => {
    const x = calculateSale(base);
    // Independently derived: buy turnover 27,334.60; buy STT 27, stamp 4.10,
    // exchange .84, SEBI .03, GST .16. Sell turnover 28,130.00; STT 28,
    // exchange .86, SEBI .03, DP 13, GST 2.50. No IPFT at paise precision.
    expect(x.charges.buyTotal).toBe("32.13");
    expect(x.charges.sellTotal).toBe("44.39");
    expect(x.values.acquisitionCost).toBe("27366.73");
    expect(x.result.brokerProceeds).toBe("28085.61");
    expect(x.tax.stcg).toBe("773.88");
    expect(x.tax.stcgTax).toBe("154.78");
    expect(x.tax.cess).toBe("6.19");
    expect(x.tax.totalTax).toBe("160.97");
    expect(x.result.afterTaxProceeds).toBe("27924.64");
    expect(x.result.netProfit).toBe("557.91");
    equal(
      x.result.netProfit,
      D(x.result.afterTaxProceeds).minus(x.values.acquisitionCost),
    );
    expect(
      x.charges.items.every((row) => ["buy", "sell"].includes(row.side)),
    ).toBe(true);
  });
  it("uses actual historical expenses without applying the sale-date tariff", () => {
    const x = calculateSale({
      ...base,
      holdingType: "long",
      purchaseDate: "2024-06-01",
      actualBuyCharges: "100",
      deductibleBuyCharges: "70",
    });
    expect(x.charges.buyTotal).toBe("100.00");
    expect(x.transaction.purchaseRuleSet).toBe("user-supplied");
    expect(x.tax.ltcg).toBe("709.01");
    expect(x.tax.totalTax).toBe("0.00");
    expect(() =>
      calculateSale({
        ...base,
        holdingType: "long",
        purchaseDate: "2024-06-01",
      }),
    ).toThrow(/historical purchase tariffs/);
  });
  it("keeps the same-day tariff assumption visible when purchase date is missing", () => {
    expect(calculateSale(base).transaction.warnings.join(" ")).toMatch(
      /sale-date tariff as an approximation/,
    );
  });
  it("checks the holding period on and after the anniversary", () => {
    expect(holdingForDates("2025-10-08", "2026-10-07")).toBe("short");
    expect(holdingForDates("2025-10-08", "2026-10-08")).toBe("short");
    expect(holdingForDates("2025-10-08", "2026-10-09")).toBe("long");
    expect(holdingForDates("2024-02-29", "2025-02-28")).toBe("short");
    expect(() => holdingForDates("2026-10-09", "2026-10-08")).toThrow();
  });
  it("rejects incompatible holding selection", () =>
    expect(() =>
      calculateSale({
        ...base,
        purchaseDate: "2026-06-01",
        holdingType: "long",
      }),
    ).toThrow(/holding type/));
  it("selects tax-law references at the 1 April transition", () => {
    expect(taxReference("2026-03-31").name).toMatch(/111A/);
    expect(taxReference("2026-04-01").name).toMatch(/196 \/ 198/);
  });
  it("permits short losses against STCG but not long losses", () => {
    const normal = calculateSale(base),
      lt = calculateSale({ ...base, eligibleLongLoss: "1000" }),
      st = calculateSale({ ...base, eligibleShortLoss: "1000" });
    expect(lt.tax.totalTax).toBe(normal.tax.totalTax);
    expect(st.tax.totalTax).toBe("0.00");
    expect(st.tax.shortLossAgainstShort).toBe(normal.tax.stcg);
  });
  it("uses only eligible unused basic exemption supplied, never negative tax", () => {
    const x = calculateSale({ ...base, basicExemptionShort: "1000" });
    expect(x.tax.totalTax).toBe("0.00");
    expect(x.tax.basicExemptionShort).toBe(x.tax.stcg);
  });
  it("applies surcharge boundaries to estimated annual context", () => {
    expect(
      calculateSale({ ...base, annualTaxableIncome: "5000000" }).tax
        .surchargeRate,
    ).toBe("0.10");
    expect(
      calculateSale({ ...base, annualTaxableIncome: "10000000" }).tax
        .surchargeRate,
    ).toBe("0.15");
  });
  it("uses valid grid points and verifies neighbours for ordinary targets", () => {
    const input = { ...base, tickSize: "0.05" };
    const sale = solvePrice(input, "500", "sell");
    const target = solveTargetReturn(input, "5");
    const buy = solveMaximumBuyForReturn(input, "5");
    for (const result of [sale, target, buy]) {
      equal(D(result.price).mod("0.05"), 0);
      expect(result.solver.targetMet).toBe(true);
      expect(result.solver.globalOptimumGuaranteed).toBe(false);
    }
    expect(D(sale.calculation.result.netProfit).gte(500)).toBe(true);
    expect(
      D(
        calculateSale({
          ...input,
          sellPrice: D(sale.price).minus("0.05").toFixed(2),
        }).result.netProfit,
      ).lt(500),
    ).toBe(true);
    for (const result of [target, buy])
      expect(
        D(result.calculation.result.netProfit)
          .times(100)
          .gte(D(result.calculation.values.acquisitionCost).times(5)),
      ).toBe(true);
    expect(
      D(
        calculateSale({
          ...input,
          buyPrice: D(buy.price).plus("0.05").toFixed(2),
        }).result.netProfit,
      )
        .times(100)
        .lt(
          D(
            calculateSale({
              ...input,
              buyPrice: D(buy.price).plus("0.05").toFixed(2),
            }).values.acquisitionCost,
          ).times(5),
        ),
    ).toBe(true);
  });
  it("handles very small trades without zero denominators", () =>
    expect(
      enrichSale({ ...base, quantity: 1, buyPrice: "0.01", sellPrice: "1" })
        .result.returnPercentage,
    ).toMatch(/^-?\d+\.\d{2}$/));
});

describe("request bounds and supported BSE groups", () => {
  it("matches unambiguous BSE mappings and rejects ambiguous group codes", () => {
    for (const [group, category] of Object.entries(BSE_GROUP_MAPPINGS)) {
      const expected = typeof category === "string";
      expect(
        saleSchema.safeParse({ ...base, exchange: "BSE", bseGroup: group })
          .success,
      ).toBe(expected);
      expect(
        bseTransactionRate(ruleForDate(base.transactionDate), group) !==
          undefined,
      ).toBe(expected);
    }
    for (const group of ["NS", "NT", "P", "ZP", "SS", "ST", "constructor"])
      expect(
        saleSchema.safeParse({ ...base, exchange: "BSE", bseGroup: group })
          .success,
      ).toBe(false);
  });
  it.each([
    { quantity: 1000001 },
    { quantity: true },
    { quantity: "1e4" },
    { quantity: [] },
    { buyPrice: "0.0001" },
    { buyPrice: "10000001" },
    { sellOrders: 98 },
    { annualTaxableIncome: "9".repeat(50) },
    { actualBuyCharges: "30", deductibleBuyCharges: "31" },
    { actualBuyCharges: "0" },
    { basicExemptionShort: "500000", basicExemptionLong: "1" },
    { purchaseDate: "2027-01-01" },
    { tickSize: "0" },
  ])("rejects invalid bounded request %o", (invalid) =>
    expect(saleSchema.safeParse({ ...base, ...invalid }).success).toBe(false),
  );
  it("requires endpoint-specific inputs and refuses oversized or non-JSON bodies", () => {
    expect(
      schemaForCalculation("sale").safeParse({ ...base, buyPrice: undefined })
        .success,
    ).toBe(false);
    expect(call("target-profit", base).status).toBe(400);
    expect(call("maximum-buy-price", base).status).toBe(400);
    expect(call("sale", { ...base, unknown: "x".repeat(21000) }).status).toBe(
      413,
    );
    expect(call("sale", base, { "content-type": "text/plain" }).status).toBe(
      415,
    );
    expect(call("sale", base).headers["Cache-Control"]).toBe("no-store");
  });
});
