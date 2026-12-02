import Decimal from "decimal.js";
import { D, rupee, zero } from "./money.js";
import { calculateCharges } from "./charges.js";
import {
  ruleForDate,
  taxReference,
  TICK_SOURCE,
} from "../rules/marketRules.js";
import { firstLongTermDate, validDate } from "./planningDates.js";
import { brokerById } from "../brokers/brokerRules.js";

const sum = (values) =>
  values.reduce((total, value) => total.plus(value), zero());
const money = (value) => rupee(value).toFixed(2);
const positive = (value) => Decimal.max(value, 0);
const limit = D("10000000");
const available = (value) => D(value || 0);
const groups = (input) =>
  input.holdingType === "mixed"
    ? [
        { type: "short", quantity: D(input.shortQuantity) },
        { type: "long", quantity: D(input.longQuantity) },
      ]
    : [{ type: input.holdingType, quantity: D(input.quantity) }];
export const shareQuantity = (input) =>
  sum(groups(input).map((x) => x.quantity));

// Listed equity becomes long-term only AFTER 12 calendar months. A single
// date cannot certify multiple lots, corporate actions or other tax conditions.
export function holdingForDates(purchaseDate, saleDate) {
  if (!validDate(purchaseDate) || !validDate(saleDate))
    throw new Error("Choose valid purchase and sale dates.");
  if (purchaseDate > saleDate)
    throw new Error("Choose a purchase date no later than the sale date.");
  return saleDate >= firstLongTermDate(purchaseDate) ? "long" : "short";
}

function taxForGroups({
  holdingGroups,
  buyValue: totalBuy,
  sellValue: totalSell,
  charges,
  market,
  input,
  fifo = false,
}) {
  const quantity = sum(holdingGroups.map((x) => x.quantity));
  const deductible = sum(
    charges
      .filter(
        (x) =>
          (!fifo || x.side === "sell") &&
          x.deductible !== false &&
          !x.name.startsWith("STT"),
      )
      .map((x) => D(x.amount)),
  );
  // Allocate rounded transaction totals and give the last group the remainder.
  // This keeps displayed purchase, sale, deductible charges and gain reconciled.
  let remainingBuy = totalBuy,
    remainingSell = totalSell,
    remainingCharges = deductible;
  const data = holdingGroups.map((group, index) => {
    const last = index === holdingGroups.length - 1;
    const buyValue = fifo
      ? group.buyValue
      : last
        ? remainingBuy
        : rupee(totalBuy.times(group.quantity).div(quantity));
    const sellValue = last
      ? remainingSell
      : rupee(totalSell.times(group.quantity).div(quantity));
    const allocated = last
      ? remainingCharges
      : rupee(deductible.times(group.quantity).div(quantity));
    remainingBuy = remainingBuy.minus(buyValue);
    remainingSell = remainingSell.minus(sellValue);
    remainingCharges = remainingCharges.minus(allocated);
    const taxBasis = fifo ? group.taxBasis : buyValue;
    const deductibleExpenses = fifo
      ? allocated.plus(group.buyDeductible)
      : allocated;
    return {
      ...group,
      buyValue,
      taxBasis,
      sellValue,
      charges: deductibleExpenses,
      gain: sellValue.minus(taxBasis).minus(deductibleExpenses),
    };
  });
  const shortGain = sum(
    data.filter((x) => x.type === "short").map((x) => x.gain),
  );
  const longGain = sum(
    data.filter((x) => x.type === "long").map((x) => x.gain),
  );
  return {
    ...estimateTaxFromGains(shortGain, longGain, market, input),
    groups: data,
  };
}

// Shared annual/transaction estimate; inputs represent eligible signed gains after expenses.
export function estimateTaxFromGains(shortGain, longGain, market, input) {
  shortGain = D(shortGain);
  longGain = D(longGain);
  // Available eligible losses only: use long loss against long gain, then short
  // loss against short gain and any remaining long gain. Never offset short
  // gains using long losses or claim a negative transaction tax refund.
  let short = positive(shortGain),
    long = positive(longGain);
  const longLossUsed = Decimal.min(
    long,
    available(input.eligibleLongLoss).plus(positive(longGain.negated())),
  );
  long = long.minus(longLossUsed);
  const shortLoss = available(input.eligibleShortLoss).plus(
    positive(shortGain.negated()),
  );
  const shortLossAgainstShort = Decimal.min(short, shortLoss);
  short = short.minus(shortLossAgainstShort);
  const shortLossAgainstLong = Decimal.min(
    long,
    shortLoss.minus(shortLossAgainstShort),
  );
  long = long.minus(shortLossAgainstLong);
  // User supplies already-determined unused basic exemption allocations; not a
  // slab calculation. Do not deduct the same annual amount twice.
  const basicShort = Decimal.min(short, available(input.basicExemptionShort));
  const basicLong = Decimal.min(long, available(input.basicExemptionLong));
  const taxableStcg = short.minus(basicShort);
  const exemption = Decimal.min(
    long.minus(basicLong),
    positive(D(market.tax.ltcgExemption).minus(input.ltcgUsed || 0)),
  );
  const taxableLtcg = long.minus(basicLong).minus(exemption);
  const stcgTax = rupee(taxableStcg.times(market.tax.stcgRate));
  const ltcgTax = rupee(taxableLtcg.times(market.tax.ltcgRate));
  const incomeTax = stcgTax.plus(ltcgTax);
  // Annual taxable income entered by user must exclude this sale and any losses
  // allocated above; special-rate surcharge only, not whole-return liability.
  const context = available(input.annualTaxableIncome).plus(short).plus(long);
  const surchargeRule = [...market.tax.surcharge]
    .reverse()
    .find((x) => context.gt(x.above));
  const surcharge = rupee(incomeTax.times(surchargeRule?.rate ?? 0));
  const cess = rupee(incomeTax.plus(surcharge).times(market.cessRate));
  return {
    shortGain,
    longGain,
    taxableStcg,
    taxableLtcg,
    exemption,
    stcgTax,
    ltcgTax,
    incomeTax,
    surcharge,
    cess,
    totalTax: incomeTax.plus(surcharge).plus(cess),
    surchargeRate: surchargeRule?.rate ?? "0",
    longLossUsed,
    shortLossAgainstShort,
    shortLossAgainstLong,
    basicShort,
    basicLong,
  };
}

export function calculateSale(input, fifoGroups = null) {
  if ((!fifoGroups && !input.buyPrice) || !input.sellPrice)
    throw new Error("Enter both the buying and selling prices.");
  if (!validDate(input.transactionDate))
    throw new Error("Choose a valid transaction date.");
  const market = ruleForDate(input.transactionDate);
  const broker = brokerById(input.broker, input.transactionDate);
  const actual =
    input.actualBuyCharges != null && input.actualBuyCharges !== "";
  if (
    actual &&
    (input.deductibleBuyCharges == null ||
      input.deductibleBuyCharges === "" ||
      !D(input.actualBuyCharges).isFinite() ||
      !D(input.deductibleBuyCharges).isFinite() ||
      D(input.deductibleBuyCharges).lt(0) ||
      D(input.actualBuyCharges).lt(input.deductibleBuyCharges))
  )
    throw new Error(
      "Enter valid total and deductible purchase expenses; deductible expenses cannot exceed total expenses.",
    );
  const purchaseDate = input.purchaseDate || null;
  if (purchaseDate && input.holdingType === "mixed")
    throw new Error(
      "Choose separate holding quantities without a single purchase date for mixed holdings.",
    );
  if (
    purchaseDate &&
    holdingForDates(purchaseDate, input.transactionDate) !== input.holdingType
  )
    throw new Error(
      "Choose the holding type that matches the purchase and sale dates (long-term means more than 12 months).",
    );
  if (!actual && purchaseDate && purchaseDate < "2026-03-01")
    throw new Error(
      "We don't have historical purchase tariffs for that date. Enter actual total and deductible purchase expenses in Advanced estimation inputs.",
    );
  const buyMarket = actual
    ? null
    : purchaseDate
      ? ruleForDate(purchaseDate)
      : market;
  const buyBroker = actual
    ? null
    : purchaseDate
      ? brokerById(input.broker, purchaseDate)
      : broker;
  const buyPrice = D(input.buyPrice || 0),
    sellPrice = D(input.sellPrice);
  const holdingGroups = fifoGroups || groups(input),
    quantity = fifoGroups
      ? sum(fifoGroups.map((g) => g.quantity))
      : shareQuantity(input);
  if (
    !quantity.isInteger() ||
    quantity.lte(0) ||
    quantity.gt(1000000) ||
    holdingGroups.some((g) => !g.quantity.isInteger() || g.quantity.lte(0))
  )
    throw new Error("Enter a valid number of shares (up to 10 lakh).");
  if (
    (fifoGroups ? [sellPrice] : [buyPrice, sellPrice]).some(
      (v) => !v.isFinite() || v.lt("0.01") || v.gt(limit),
    )
  )
    throw new Error("Enter prices between zero and ₹1 crore.");
  for (const orders of [input.buyOrders ?? 1, input.sellOrders ?? 1]) {
    const count = D(orders);
    if (
      !count.isFinite() ||
      !count.isInteger() ||
      count.lt(1) ||
      count.gt(10000) ||
      count.gt(quantity)
    )
      throw new Error(
        "Enter at most 10,000 orders and no more orders than shares.",
      );
  }
  const buyValue = fifoGroups
      ? sum(fifoGroups.map((g) => g.buyValue))
      : rupee(quantity.times(buyPrice)),
    sellValue = rupee(quantity.times(sellPrice));
  const charges = calculateCharges({
    buyValue,
    sellValue,
    buyOrders: input.buyOrders ?? 1,
    sellOrders: input.sellOrders ?? 1,
    broker,
    market,
    buyBroker,
    buyMarket,
    exchange: input.exchange,
    bseGroup: input.bseGroup,
    dpCategory: input.dpCategory,
    actualBuyCharges: actual ? input.actualBuyCharges : undefined,
    deductibleBuyCharges: input.deductibleBuyCharges,
  });
  const buyCharges = sum(
    charges.filter((x) => x.side === "buy").map((x) => D(x.amount)),
  );
  const sellCharges = sum(
    charges.filter((x) => x.side === "sell").map((x) => D(x.amount)),
  );
  const acquisitionCost = buyValue.plus(buyCharges);
  const brokerProceeds = sellValue.minus(sellCharges);
  const grossProfit = sellValue.minus(buyValue);
  const profitBeforeTax = brokerProceeds.minus(acquisitionCost);
  const tax = taxForGroups({
    holdingGroups,
    buyValue,
    sellValue,
    charges,
    market,
    input,
    fifo: !!fifoGroups,
  });
  const afterTaxProceeds = brokerProceeds.minus(tax.totalTax);
  const netProfit = afterTaxProceeds.minus(acquisitionCost);
  const warnings = [
    fifoGroups
      ? "Resident individual, qualifying listed equity delivery only. One security; equal order values; one sell day; no automatic corporate action or special account adjustments."
      : "Resident individual, qualifying listed equity delivery only. One security; equal order values; one sell day; no corporate action or special account adjustments.",
    "Income tax is an estimate, not normally withheld by the broker on an ordinary resident sale. Annual tax, surcharge marginal relief, rebates, exemptions and loss eligibility require independent verification.",
  ];
  if (!purchaseDate && !actual)
    warnings.push(
      "Purchase date/actual expenses not supplied: purchase fees use the sale-date tariff as an approximation, not reconstructed historical costs.",
    );
  if (purchaseDate && !actual)
    warnings.push(
      "Purchase and sale use the same selected broker/exchange/category; enter actual purchase expenses if these differed.",
    );
  if (fifoGroups)
    warnings.push(
      "FIFO estimate for one security in one demat account; actual remaining-lot costs supplied by you, sale expenses allocated by shares. Adjusted tax basis is user-supplied, not independently validated.",
    );
  if (!fifoGroups && input.holdingType === "mixed")
    warnings.push(
      "Mixed quantities share one average buy price and allocated fees. This is not FIFO or a lot-level tax calculation.",
    );
  if (!input.annualTaxableIncome)
    warnings.push(
      "Annual taxable income not supplied: surcharge uses this sale's net gains only; actual surcharge may differ.",
    );
  if (input.exchange === "BSE")
    warnings.push(
      "BSE tariff must be confirmed from the scrip/category and settlement mechanism. Special settlement offsets and odd-lot exceptions are not modelled.",
    );
  if (input.transactionDate > "2026-11-26")
    warnings.push(
      "Sale date is later than the last targeted rule review; later tariff/law changes are not known to this version.",
    );
  const sources = [
    ...new Map(
      [
        ...charges.map((x) => x.source).filter(Boolean),
        taxReference(input.transactionDate),
        TICK_SOURCE,
        {
          name: "Income Tax Department - capital loss eligibility",
          url: "https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/set-offcarry-forward-losses",
          lastVerified: "2026-11-26",
        },
        {
          name: "Income Tax Department - basic exemption limits",
          url: "https://www.incometaxindia.gov.in/w/is-there-any-limit-of-income-below-which-i-need-not-pay-tax-",
          lastVerified: "2026-11-26",
        },
      ].map((x) => [x.url, x]),
    ).values(),
  ];
  return {
    transaction: {
      ...input,
      brokerName: broker.name,
      quantity: quantity.toFixed(0),
      ruleSet: market.id,
      ruleRevision: broker.revision ?? "stage1-2026-11-26",
      purchaseRuleSet: actual ? "user-supplied" : buyMarket.id,
      purchaseDate,
      estimate: warnings.join(" "),
      warnings,
      sources,
      taxReference: taxReference(input.transactionDate),
    },
    values: {
      buyValue: money(buyValue),
      sellValue: money(sellValue),
      acquisitionCost: money(acquisitionCost),
      grossProfit: money(grossProfit),
      profitBeforeTax: money(profitBeforeTax),
    },
    charges: {
      items: charges,
      total: money(buyCharges.plus(sellCharges)),
      buyTotal: money(buyCharges),
      sellTotal: money(sellCharges),
    },
    tax: {
      stcgRate: market.tax.stcgRate,
      ltcgRate: market.tax.ltcgRate,
      cessRate: market.cessRate,
      ltcgAnnualThreshold: market.tax.ltcgExemption,
      stcg: money(tax.shortGain),
      ltcg: money(tax.longGain),
      taxableStcg: money(tax.taxableStcg),
      ltcgExemption: money(tax.exemption),
      taxableLtcg: money(tax.taxableLtcg),
      stcgTax: money(tax.stcgTax),
      ltcgTax: money(tax.ltcgTax),
      incomeTax: money(tax.incomeTax),
      surcharge: money(tax.surcharge),
      surchargeRate: tax.surchargeRate,
      cess: money(tax.cess),
      totalTax: money(tax.totalTax),
      shortLossAgainstShort: money(tax.shortLossAgainstShort),
      shortLossAgainstLong: money(tax.shortLossAgainstLong),
      longLossUsed: money(tax.longLossUsed),
      basicExemptionShort: money(tax.basicShort),
      basicExemptionLong: money(tax.basicLong),
      groups: tax.groups.map((g) => ({
        type: g.type,
        quantity: g.quantity.toFixed(0),
        buyValue: money(g.buyValue),
        ...(fifoGroups ? { taxBasis: money(g.taxBasis) } : {}),
        sellValue: money(g.sellValue),
        charges: money(g.charges),
        capitalGain: money(g.gain),
      })),
    },
    result: {
      netProfit: money(netProfit),
      netSaleProceeds: money(brokerProceeds),
      brokerProceeds: money(brokerProceeds),
      afterTaxProceeds: money(afterTaxProceeds),
      returnPercentage: acquisitionCost.isZero()
        ? null
        : money(netProfit.div(acquisitionCost).times(100)),
    },
  };
}

// Bounded search on the actual price grid; verify using exact decimal monetary
// results, not displayed rounded percentages. Local scan handles fee steps.
// Global optimality is NOT guaranteed across all tariff/tax discontinuities.
function solve(input, targetValue, direction, percent = false) {
  const target = D(targetValue ?? NaN);
  if (!target.isFinite() || target.lt(0) || (percent && target.lte(0)))
    throw new Error("Enter a valid profit target.");
  const fixed = D(
    direction === "sell" ? (input.buyPrice ?? NaN) : (input.sellPrice ?? NaN),
  );
  if (!fixed.isFinite() || fixed.lt("0.01") || fixed.gt(limit))
    throw new Error("Enter a valid fixed share price.");
  const tick = D(input.tickSize || "0.01");
  if (!["0.01", "0.05", "0.1", "0.5", "1", "5"].includes(tick.toString()))
    throw new Error("Choose a supported tick size.");
  const key = direction === "sell" ? "sellPrice" : "buyPrice";
  const max = (direction === "sell" ? limit : fixed).div(tick).floor();
  const at = (n) =>
    calculateSale({ ...input, [key]: n.times(tick).toFixed(2) });
  const meets = (calculation) =>
    percent
      ? D(calculation.result.netProfit)
          .times(100)
          .gte(target.times(calculation.values.acquisitionCost))
      : D(calculation.result.netProfit).gte(target);
  let left = D(1),
    right = max;
  if (right.lt(left))
    throw new Error(
      "This profit target cannot be reached on the selected price grid.",
    );
  const boundary = direction === "sell" ? right : left;
  if (!meets(at(boundary)))
    throw new Error(
      "This profit target cannot be reached within the supported price range.",
    );
  for (let i = 0; i < 40 && left.lt(right); i++) {
    const middle =
      direction === "sell"
        ? left.plus(right).div(2).floor()
        : left.plus(right).div(2).ceil();
    const ok = meets(at(middle));
    if (direction === "sell") {
      if (ok) right = middle;
      else left = middle.plus(1);
    } else {
      if (ok) left = middle;
      else right = middle.minus(1);
    }
  }
  let best = left,
    calculation = at(best);
  if (!meets(calculation))
    throw new Error(
      "This profit target cannot be reached at the rounded price. Try a different target.",
    );
  for (let i = 1; i <= 32; i++) {
    const n = direction === "sell" ? left.minus(i) : left.plus(i);
    if (n.lt(1) || n.gt(max)) break;
    const candidate = at(n);
    if (meets(candidate)) {
      best = n;
      calculation = candidate;
    }
  }
  return {
    price: best.times(tick).toFixed(2),
    calculation,
    solver: {
      tickSize: tick.toString(),
      tickSizeConfirmed: !!input.tickSize,
      targetMet: true,
      globalOptimumGuaranteed: false,
      note: "Verified on the selected price grid. Fee/tax discontinuities may permit a better price outside the bounded search. Confirm the security's actual tick size and order restrictions.",
    },
  };
}
export function solvePrice(input, targetProfit, direction) {
  if (!["buy", "sell"].includes(direction))
    throw new Error("This price calculation is not supported.");
  return solve(input, targetProfit, direction);
}
export function solveTargetReturn(input, targetPercent) {
  return solve(input, targetPercent, "sell", true);
}
export function solveMaximumBuyForReturn(input, targetPercent) {
  return solve(input, targetPercent, "buy", true);
}
export function enrichSale(input) {
  const calculation = calculateSale(input);
  try {
    const solved = solvePrice(input, "0", "sell");
    return {
      ...calculation,
      result: {
        ...calculation.result,
        breakEvenPrice: solved.price,
        breakEvenSolver: solved.solver,
      },
    };
  } catch (error) {
    if (!error.message.startsWith("This profit target cannot be reached"))
      throw error;
    return {
      ...calculation,
      result: { ...calculation.result, breakEvenPrice: null },
    };
  }
}
