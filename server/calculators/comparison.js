import { BROKERS } from "../brokers/brokerRules.js";
import { calculateSale } from "./engine.js";
import { D } from "./money.js";
import { ruleForDate } from "../rules/marketRules.js";

// Each scenario is an independent alternative, not a portfolio or annual tax return.
export function compareTrade({ trade, bseCategory, tradesPerYear }) {
  ruleForDate(trade.transactionDate);
  const exchanges = bseCategory ? ["NSE", "BSE"] : ["NSE"];
  const rows = [];
  for (const broker of Object.values(BROKERS)) {
    for (const exchange of exchanges) {
      const id = `${broker.id}-${exchange}`;
      if (trade.transactionDate < broker.effectiveFrom) {
        rows.push({
          id,
          broker: broker.id,
          exchange,
          unavailable: true,
          supportedFrom: broker.effectiveFrom,
        });
        continue;
      }
      const input = {
        ...trade,
        broker: broker.id,
        exchange,
        bseGroup: exchange === "BSE" ? bseCategory : undefined,
      };
      const calculation = calculateSale(input);
      const single =
        trade.buyOrders === 1 && trade.sellOrders === 1
          ? calculation
          : calculateSale({ ...input, buyOrders: 1, sellOrders: 1 });
      rows.push({
        id,
        broker: broker.id,
        exchange,
        calculation,
        singleOrderCharges: single.charges.total,
        splitDifference: D(calculation.charges.total)
          .minus(single.charges.total)
          .toFixed(2),
        annualTradingCharges: D(calculation.charges.total)
          .times(tradesPerYear)
          .toFixed(2),
      });
    }
  }
  return { rows, tradesPerYear, bseCategory: bseCategory ?? null };
}
