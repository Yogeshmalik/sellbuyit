import { D, rupee, zero } from "./money.js";
import {
  calculateSale,
  holdingForDates,
  estimateTaxFromGains,
} from "./engine.js";
import { calculatePurchaseCharges } from "./charges.js";
import { ruleForDate, taxReference } from "../rules/marketRules.js";
import { brokerById } from "../brokers/brokerRules.js";
import {
  fifoOrder,
  firstLongTermDate,
  taxYear,
  validDate,
} from "./planningDates.js";

const sum = (values) => values.reduce((s, v) => s.plus(v), zero());
const money = (v) => rupee(v).toFixed(2);
const fifoSource = {
  name: "Income Tax Department - capital gains guidance (FIFO in demat accounts)",
  url: "https://www.incometaxindia.gov.in/w/capital-gain",
  lastVerified: "2026-11-27",
};
// Each lot describes only the shares still held; historical expenses must be
// entered for that remainder. Partial sale allocates costs proportionately.
export function allocateLots(lots, quantity, date) {
  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > lots.reduce((total, lot) => total + lot.quantity, 0)
  )
    throw new Error("Enter a sale quantity within remaining holdings.");
  if (
    !validDate(date) ||
    lots.some(
      (lot) =>
        !validDate(lot.creditDate) ||
        !validDate(lot.acquisitionDate) ||
        lot.creditDate > date ||
        lot.acquisitionDate > lot.creditDate,
    )
  )
    throw new Error(
      "Choose acquisition and credit dates no later than the sale date.",
    );
  let left = quantity;
  return fifoOrder(lots).map((l) => {
    const sold = Math.min(l.quantity, left);
    left -= sold;
    const portion = (v) => rupee(D(v).times(sold).div(l.quantity));
    return {
      index: l.index,
      acquisitionDate: l.acquisitionDate,
      creditDate: l.creditDate,
      quantity: l.quantity,
      sold,
      remaining: l.quantity - sold,
      holding: holdingForDates(l.acquisitionDate, date),
      eligibleDate: firstLongTermDate(l.acquisitionDate),
      daysToLongTerm: Math.max(
        0,
        (Date.parse(firstLongTermDate(l.acquisitionDate)) - Date.parse(date)) /
          86400000,
      ),
      buyValue: money(portion(l.buyValue)),
      taxBasis: money(portion(l.taxBasis ?? l.buyValue)),
      buyCharges: money(portion(l.buyCharges)),
      deductibleBuyCharges: money(portion(l.deductibleBuyCharges)),
    };
  });
}
export function fifoSale(
  plan,
  quantity = plan.quantity,
  price = plan.sellPrice,
  date = plan.transactionDate,
  context = plan.context,
) {
  const allocation = allocateLots(plan.lots, quantity, date);
  const sold = allocation.filter((l) => l.sold > 0);
  if (!sum(sold.map((l) => l.sold)).eq(quantity))
    throw new Error("Enter a sale quantity within remaining holdings.");
  const groups = ["short", "long"].flatMap((type) => {
    const rows = sold.filter((l) => l.holding === type);
    return rows.length
      ? [
          {
            type,
            quantity: sum(rows.map((l) => l.sold)),
            buyValue: sum(rows.map((l) => l.buyValue)),
            taxBasis: sum(rows.map((l) => l.taxBasis)),
            buyDeductible: sum(rows.map((l) => l.deductibleBuyCharges)),
          },
        ]
      : [];
  });
  const totalBuy = sum(sold.map((l) => l.buyValue));
  const input = {
    ...context,
    broker: plan.broker,
    exchange: plan.exchange,
    bseGroup: plan.bseGroup,
    dpCategory: plan.dpCategory,
    transactionDate: date,
    sellPrice: price,
    quantity,
    holdingType: groups.length === 2 ? "mixed" : groups[0].type,
    shortQuantity: groups.find((g) => g.type === "short")?.quantity.toNumber(),
    longQuantity: groups.find((g) => g.type === "long")?.quantity.toNumber(),
    buyPrice: totalBuy.div(quantity).toFixed(4),
    buyOrders: 1,
    sellOrders: plan.sellOrders,
    actualBuyCharges: money(sum(sold.map((l) => l.buyCharges))),
    deductibleBuyCharges: money(sum(sold.map((l) => l.deductibleBuyCharges))),
  };
  const calculation = calculateSale(input, groups);
  calculation.transaction.sources.push(fifoSource);
  // Individual sale proceeds/expense and gain shown with cumulative rounding
  // inside each tax group to reconcile with the common tax engine.
  for (const g of calculation.tax.groups) {
    const rows = sold.filter((l) => l.holding === g.type);
    let shares = zero(),
      prevSale = zero(),
      prevFee = zero();
    const sellDeductible = D(g.charges).minus(
      sum(rows.map((l) => l.deductibleBuyCharges)),
    );
    for (const l of rows) {
      shares = shares.plus(l.sold);
      const sale = rupee(D(g.sellValue).times(shares).div(g.quantity)),
        fee = rupee(sellDeductible.times(shares).div(g.quantity));
      l.saleValue = money(sale.minus(prevSale));
      l.sellDeductible = money(fee.minus(prevFee));
      l.capitalGain = money(
        D(l.saleValue)
          .minus(l.taxBasis)
          .minus(l.deductibleBuyCharges)
          .minus(l.sellDeductible),
      );
      prevSale = sale;
      prevFee = fee;
    }
  }
  return { allocation, calculation };
}
const totalQuantity = (p) => p.lots.reduce((s, l) => s + l.quantity, 0);
const invested = (p) =>
  sum(p.lots.map((l) => D(l.buyValue).plus(l.buyCharges)));
// Bounded integer search, verified candidate; not a proof of global minimum
// across fee/tax discontinuities. No negative or impossible target claims.
function search(min, max, at, meets) {
  let lo = D(min),
    hi = D(max);
  const ceiling = hi;
  if (hi.lt(lo)) return null;
  const top = at(hi);
  if (!meets(top)) return null;
  for (let i = 0; i < 40 && lo.lt(hi); i++) {
    const mid = lo.plus(hi).div(2).floor();
    if (meets(at(mid))) hi = mid;
    else lo = mid.plus(1);
  }
  let best = lo,
    result = at(lo);
  if (!meets(result)) return null;
  for (let i = 1; i <= 12; i++) {
    const n = lo.minus(i);
    if (n.lt(min)) break;
    const candidate = at(n);
    if (meets(candidate)) {
      best = n;
      result = candidate;
    }
  }
  return {
    candidate: best.toString(),
    result,
    verified: true,
    globalOptimumGuaranteed: false,
    upperBound: ceiling.toString(),
  };
}
function priceSearch(plan, quantity, date, context, target) {
  const tick = D(plan.tickSize || "0.01");
  const found = search(
    1,
    D("10000000").div(tick).floor(),
    (n) => fifoSale(plan, quantity, n.times(tick).toFixed(2), date, context),
    (x) => D(x.calculation.result.netProfit).gte(target),
  );
  return found
    ? {
        price: D(found.candidate).times(tick).toFixed(2),
        ...found,
        tickSize: tick.toString(),
        tickSizeConfirmed: !!plan.tickSize,
      }
    : null;
}
function purchase(plan) {
  const date = plan.mode === "repurchase" ? plan.newDate : plan.transactionDate;
  const value = rupee(D(plan.newPrice).times(plan.newQuantity));
  const market = ruleForDate(date),
    broker = brokerById(plan.broker, date);
  const items = calculatePurchaseCharges({
    value,
    orders: plan.newOrders,
    market,
    broker,
    exchange: plan.exchange,
    bseGroup: plan.bseGroup,
    dpCategory: plan.dpCategory,
  });
  const fees = sum(items.map((x) => x.amount));
  return {
    date,
    quantity: plan.newQuantity,
    value: money(value),
    fees: money(fees),
    total: money(value.plus(fees)),
    items,
  };
}
export function planTrade(plan) {
  const warnings = [
    "One qualifying listed equity security in one demat account. Enter only remaining shares and their actual remaining acquisition expenses. FIFO follows credited order, then entered row order on equal dates.",
    "Sale expenses use configured tariffs and equal order values for one sale day. Income tax is an estimate, not normally deducted from each resident sale. No future price prediction or advice.",
    "Historical corporate actions and grandfathering require verified adjusted dates, amounts and tax basis. No automatic adjustments. Annual marginal relief, rebates and full return calculations remain unsupported.",
  ];
  if (
    plan.transactionDate > "2026-11-26" ||
    (plan.newDate && plan.newDate > "2026-11-26") ||
    (plan.futureDate && plan.futureDate > "2026-11-26")
  )
    warnings.push(
      "One or more dates are later than the last targeted statutory review. Later rule changes are not known.",
    );
  if (plan.mode === "annual") {
    const market = ruleForDate(plan.transactionDate);
    const tax = estimateTaxFromGains(
      plan.shortGain,
      plan.longGain,
      market,
      plan.context,
    );
    return {
      mode: plan.mode,
      taxYear: taxYear(plan.transactionDate),
      tax: Object.fromEntries(
        Object.entries(tax).map(([k, v]) => [
          k,
          k === "surchargeRate" ? v : money(v),
        ]),
      ),
      sources: [taxReference(plan.transactionDate)],
      warnings: [
        ...warnings,
        "Annual estimate covers qualifying listed-equity gains only. Enter gross positive gains after deductible costs and eligible losses separately, without double counting. Enter other taxable income excluding these gains.",
      ],
    };
  }
  const total = totalQuantity(plan),
    cost = invested(plan);
  if (plan.mode === "average") {
    const next = purchase(plan),
      combined = cost.plus(next.total);
    return {
      mode: plan.mode,
      existingQuantity: total,
      existingCost: money(cost),
      purchase: next,
      combinedQuantity: total + next.quantity,
      combinedCost: money(combined),
      averageCost: combined.div(total + next.quantity).toFixed(4),
      warnings: [
        ...warnings,
        "Cash-cost average only; this does not replace FIFO for income tax.",
      ],
    };
  }
  if (["cash", "recover"].includes(plan.mode)) {
    const target = plan.mode === "recover" ? cost : D(plan.cashTarget),
      key = plan.cashBasis === "broker" ? "brokerProceeds" : "afterTaxProceeds";
    const found = search(
      plan.sellOrders,
      total,
      (n) => fifoSale(plan, n.toNumber()),
      (x) => D(x.calculation.result[key]).gte(target),
    );
    return {
      mode: plan.mode,
      target: money(target),
      cashBasis: plan.cashBasis,
      found: found
        ? { ...found, remainingQuantity: total - Number(found.candidate) }
        : null,
      warnings: [
        ...warnings,
        "Bounded search verifies returned quantity; it may miss a better quantity or a feasible point at a fee/tax discontinuity. Recover means recover cash cost of all entered remaining shares, not tax basis.",
      ],
    };
  }
  if (plan.mode === "prices")
    return {
      mode: plan.mode,
      rows: plan.prices.map((price) => ({
        price,
        ...fifoSale(plan, plan.quantity, price),
      })),
      warnings,
    };
  const current = fifoSale(plan);
  if (plan.mode === "fifo") return { mode: plan.mode, current, warnings };
  if (plan.mode === "break-even") {
    const breakEven = priceSearch(
      plan,
      plan.quantity,
      plan.transactionDate,
      plan.context,
      "0",
    );
    return {
      mode: plan.mode,
      current,
      breakEven,
      recoveryPercent: breakEven
        ? money(D(breakEven.price).div(plan.sellPrice).minus(1).times(100))
        : null,
      warnings: [
        ...warnings,
        "Price grid must match actual security tick size. Bounded search does not guarantee the globally lowest price.",
      ],
    };
  }
  if (plan.mode === "wait") {
    const future = fifoSale(
      plan,
      plan.quantity,
      plan.futurePrice,
      plan.futureDate,
      plan.futureContext,
    );
    const samePrice = fifoSale(
      plan,
      plan.quantity,
      plan.sellPrice,
      plan.futureDate,
      plan.futureContext,
    );
    const equivalent = priceSearch(
      plan,
      plan.quantity,
      plan.futureDate,
      plan.futureContext,
      current.calculation.result.netProfit,
    );
    return {
      mode: plan.mode,
      current,
      future,
      samePrice,
      equivalent,
      sameTaxYear: taxYear(plan.transactionDate) === taxYear(plan.futureDate),
      equivalentChange: equivalent
        ? money(D(equivalent.price).div(plan.sellPrice).minus(1).times(100))
        : null,
      difference: money(
        D(future.calculation.result.netProfit).minus(
          current.calculation.result.netProfit,
        ),
      ),
      warnings: [
        ...warnings,
        "These are alternative sales, not consecutive transactions. Supply independent tax context for each sale year; no carry-over of allowances is inferred. Future charges and laws may change. Long-term eligibility date is not an exchange trading-day guarantee.",
      ],
    };
  }
  const next = purchase(plan);
  return {
    mode: plan.mode,
    current,
    purchase: next,
    cashRemaining: money(
      D(current.calculation.result.brokerProceeds).minus(next.total),
    ),
    afterReserve: money(
      D(current.calculation.result.afterTaxProceeds).minus(next.total),
    ),
    sharesAfter: total - plan.quantity + next.quantity,
    warnings: [
      ...warnings,
      "Repurchase is a separate hypothetical delivery purchase, not a same-day square-off calculation. Sale settlement may prevent immediate withdrawal or reuse. New shares have a new holding period; future exit taxes are not estimated.",
    ],
  };
}
