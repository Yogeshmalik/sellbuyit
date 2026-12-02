import Decimal from "decimal.js";
import { D, zero } from "./money.js";
import { bseTransactionRate, GST_SOURCE } from "../rules/marketRules.js";

const roundPaise = (value) =>
  D(value).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
const roundStt = (value) => D(value).toDecimalPlaces(0, Decimal.ROUND_HALF_UP);

const row = (
  name,
  side,
  rate,
  base,
  amount,
  applies,
  reason,
  rule,
  rounding = "Rounded to the nearest paise",
) => ({
  name,
  side,
  rate: String(rate ?? ""),
  base: D(base).toFixed(2),
  amount: D(amount).toFixed(2),
  applies,
  reason,
  rounding,
  source: rule?.source ?? null,
  effectiveFrom: rule?.effectiveFrom ?? null,
});

function brokeragePerOrder(orderValue, brokerage) {
  const value = D(orderValue);
  if (brokerage.kind === "free") return zero();

  const regulatoryCap = brokerage.regulatoryCapRate
    ? value.times(brokerage.regulatoryCapRate)
    : null;

  if (brokerage.kind === "flat") {
    const amount = D(brokerage.amount);
    return regulatoryCap ? Decimal.min(amount, regulatoryCap) : amount;
  }

  if (brokerage.kind === "percentage-capped-minimum") {
    const percentageAmount = value.times(brokerage.rate);
    const cappedAmount = Decimal.min(percentageAmount, D(brokerage.cap));
    const minimum = D(brokerage.minimum);
    const normalAmount = Decimal.max(cappedAmount, minimum);
    return regulatoryCap
      ? Decimal.min(normalAmount, regulatoryCap)
      : normalAmount;
  }

  throw new Error("This broker's brokerage rules are not available.");
}

export function calculateBrokerage(value, orders, broker) {
  const orderCount = D(orders);
  if (!orderCount.isInteger() || orderCount.lte(0)) {
    throw new Error("Enter a positive whole number of executed orders.");
  }

  // The UI stores only the total trade value and number of orders. We assume
  // the value was split equally across those orders so order-level caps and
  // minimums can still be modelled without inventing individual order values.
  const orderValue = D(value).div(orderCount);
  const perOrder = roundPaise(brokeragePerOrder(orderValue, broker.brokerage));
  return perOrder.times(orderCount);
}

function calculateDp({ sellValue, sellOrders, broker, dpCategory }) {
  const dp = broker.dp;
  const orderCount = D(sellOrders);

  if (dp.kind === "flat") {
    const amount = roundPaise(dp.amount);
    return dp.per === "isin-transaction" ? amount.times(orderCount) : amount;
  }

  if (dp.kind === "gendered") {
    return roundPaise(dp[dpCategory]);
  }

  if (dp.kind === "threshold-gendered") {
    // Groww applies its threshold to each sale transaction. Because the app
    // does not know the value of each individual order, assume equal split.
    const orderSellValue = D(sellValue).div(orderCount);
    const amount = orderSellValue.lt(dp.threshold)
      ? dpCategory === "female"
        ? dp.belowFemale
        : dp.belowMale
      : dp[dpCategory];
    return roundPaise(amount).times(orderCount);
  }

  throw new Error("This broker's demat charge rules are not available.");
}

function transactionRule(market, exchange, bseGroup) {
  if (exchange === "NSE") {
    return {
      ...market.exchanges.NSE,
      source: {
        name: "NSE cash-market transaction charges",
        url: market.exchanges.NSE.sourceUrl,
        lastVerified: market.exchanges.NSE.lastVerified ?? market.lastVerified,
      },
      effectiveFrom: market.effectiveFrom,
    };
  }

  if (exchange === "BSE") {
    // The current UI sends category IDs; older API clients can send legacy
    // group codes. Both must resolve to the same effective-dated rate table.
    const groupRate = bseTransactionRate(market, bseGroup);
    if (groupRate == null) {
      throw new Error(
        "We don't have a BSE fee category for that selection. Choose a supported BSE category.",
      );
    }
    return {
      transactionRate: groupRate,
      ipftRate: "0",
      source: {
        name: "BSE transaction charges",
        url: market.exchanges.BSE.sourceUrl,
        lastVerified: market.exchanges.BSE.lastVerified,
      },
      effectiveFrom: market.effectiveFrom,
    };
  }

  throw new Error("Choose NSE or BSE as the exchange.");
}

// Each side has its own dated tariff and rounding; no purchase costs leak into sale proceeds.
function sideCharges({
  value,
  orders,
  broker,
  market,
  exchange,
  bseGroup,
  dpCategory,
  side,
}) {
  const tx = transactionRule(market, exchange, bseGroup);
  const v = D(value);
  const brokerage = calculateBrokerage(v, orders, broker);
  const raw = [
    row(
      `Brokerage - ${side}`,
      side,
      broker.brokerage.rate ??
        (broker.brokerage.kind === "free" ? "0" : "flat"),
      v,
      brokerage,
      !brokerage.isZero(),
      "Broker delivery brokerage; equal order values assumed",
      broker,
    ),
    row(
      `STT - ${side}`,
      side,
      market.sttRate,
      v,
      roundStt(v.times(market.sttRate)),
      true,
      "Listed equity delivery; excluded from capital-gain deduction",
      market,
      "Nearest rupee",
    ),
    row(
      `Exchange transaction charges - ${side}`,
      side,
      tx.transactionRate,
      v,
      roundPaise(v.times(tx.transactionRate)),
      true,
      `${exchange} cash market`,
      tx,
    ),
    row(
      `SEBI turnover fees - ${side}`,
      side,
      "₹10/crore",
      v,
      roundPaise(v.times(market.sebiRate)),
      true,
      "SEBI turnover fee",
      market,
    ),
    row(
      `IPFT - ${side}`,
      side,
      tx.ipftRate,
      v,
      roundPaise(v.times(tx.ipftRate)),
      exchange === "NSE",
      exchange === "NSE"
        ? "NSE IPFT"
        : "BSE IPF included in transaction tariff",
      tx,
    ),
  ];
  if (side === "buy")
    raw.push(
      row(
        "Stamp duty",
        side,
        market.stampDutyRate,
        v,
        roundPaise(v.times(market.stampDutyRate)),
        true,
        "Delivery purchase",
        market,
      ),
    );
  else
    raw.push(
      row(
        "DP charges",
        side,
        "flat",
        v,
        calculateDp({ sellValue: v, sellOrders: orders, broker, dpCategory }),
        true,
        `Demat debit (${broker.dp.per})`,
        { ...broker, source: broker.dpSource ?? broker.source },
      ),
    );
  const base = raw
    .filter((x) => !x.name.startsWith("STT") && x.name !== "Stamp duty")
    .reduce((sum, x) => sum.plus(x.amount), zero());
  raw.push(
    row(
      `GST - ${side}`,
      side,
      market.gstRate,
      base,
      roundPaise(base.times(market.gstRate)),
      true,
      "GST on brokerage, exchange, SEBI, IPFT and DP charges",
      { ...market, source: GST_SOURCE },
    ),
  );
  return raw;
}

export function calculateCharges({
  buyValue,
  sellValue,
  buyOrders,
  sellOrders,
  broker,
  market,
  buyBroker = broker,
  buyMarket = market,
  exchange,
  bseGroup,
  dpCategory,
  actualBuyCharges,
  deductibleBuyCharges,
}) {
  const buy =
    actualBuyCharges != null
      ? [
          {
            ...row(
              "Actual purchase expenses (deductible)",
              "buy",
              "actual",
              buyValue,
              deductibleBuyCharges,
              true,
              "User-supplied eligible acquisition expenses; excludes STT",
              null,
            ),
            deductible: true,
          },
          {
            ...row(
              "Actual purchase expenses (non-deductible)",
              "buy",
              "actual",
              buyValue,
              D(actualBuyCharges).minus(deductibleBuyCharges),
              true,
              "User-supplied non-deductible expenses including STT",
              null,
            ),
            deductible: false,
          },
        ]
      : sideCharges({
          value: buyValue,
          orders: buyOrders,
          broker: buyBroker,
          market: buyMarket,
          exchange,
          bseGroup,
          dpCategory,
          side: "buy",
        });
  return [
    ...buy,
    ...sideCharges({
      value: sellValue,
      orders: sellOrders,
      broker,
      market,
      exchange,
      bseGroup,
      dpCategory,
      side: "sell",
    }),
  ];
}

// Purchase-only estimate; no fictitious sale or DP fee.
export function calculatePurchaseCharges({
  value,
  orders = 1,
  broker,
  market,
  exchange,
  bseGroup,
  dpCategory,
}) {
  return sideCharges({
    value,
    orders,
    broker,
    market,
    exchange,
    bseGroup,
    dpCategory,
    side: "buy",
  });
}
