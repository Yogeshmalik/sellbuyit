// Run: npm exec -- vitest run tests/unit/stage8-financial-invariants.test.js
import { describe, expect, it } from "vitest";
import { calculateSale } from "../../server/calculators/engine.js";
import { D } from "../../server/calculators/money.js";
import { BROKER_IDS } from "../../server/brokers/brokerRules.js";
const base = {
  exchange: "NSE",
  bseGroup: "standard375",
  holdingType: "short",
  quantity: 100,
  buyPrice: "100",
  sellPrice: "120",
  transactionDate: "2026-11-27",
  dpCategory: "male",
  buyOrders: 1,
  sellOrders: 1,
  ltcgUsed: "0",
};
const equal = (left, right) => expect(D(left).eq(right)).toBe(true);
describe("Stage 8 accounting identities for all supported broker plans", () => {
  for (const broker of BROKER_IDS)
    for (const exchange of ["NSE", "BSE"])
      for (const sellPrice of ["80", "100", "120"]) {
        it(`${broker} ${exchange} sell ${sellPrice}: cash, charges and tax reconcile`, () => {
          const x = calculateSale({ ...base, broker, exchange, sellPrice });
          equal(
            x.values.acquisitionCost,
            D(x.values.buyValue).plus(x.charges.buyTotal),
          );
          equal(
            x.charges.total,
            D(x.charges.buyTotal).plus(x.charges.sellTotal),
          );
          equal(
            x.result.brokerProceeds,
            D(x.values.sellValue).minus(x.charges.sellTotal),
          );
          equal(
            x.result.afterTaxProceeds,
            D(x.result.brokerProceeds).minus(x.tax.totalTax),
          );
          equal(
            x.result.netProfit,
            D(x.result.afterTaxProceeds).minus(x.values.acquisitionCost),
          );
          expect(D(x.tax.totalTax).gte(0)).toBe(true);
        });
      }
});
