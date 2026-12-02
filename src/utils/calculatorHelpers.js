import { initial } from "./initialValues.js";
import { MARKET_RULES } from "../../server/rules/marketRules.js";
const ltcgThreshold = Number(MARKET_RULES.at(-1).tax.ltcgExemption);
function toFieldErrors(issues = {}) {
  return Object.fromEntries(
    Object.entries(issues).map(([key, messages]) => [key, messages?.[0] || ""]),
  );
}

function friendlyNetworkError(error) {
  if (error?.name === "TypeError") {
    return globalThis.navigator?.onLine === false
      ? "You're offline. Reconnect to the internet and try again. Your current inputs are still here."
      : "We couldn't reach the calculator service. Please check your connection and try again.";
  }
  return (
    error?.message ||
    "The calculation could not be completed. Please check the highlighted fields."
  );
}

function validateClient(values, kind, targetType, targetValue) {
  const errors = {};
  const positive = (value) =>
    value !== "" && Number.isFinite(Number(value)) && Number(value) > 0;
  const whole = (value) => /^\d+$/.test(String(value)) && Number(value) > 0;

  if (!whole(values.buyOrders))
    errors.buyOrders =
      "Enter the number of separate buy orders as a positive whole number.";
  if (!whole(values.sellOrders))
    errors.sellOrders =
      "Enter the number of separate sell orders as a positive whole number.";
  if (!values.transactionDate)
    errors.transactionDate = "Choose the transaction date.";
  if (values.exchange === "BSE" && !values.bseGroup)
    errors.bseGroup = "Choose the BSE fee category for your stock.";
  if (values.holdingType === "mixed") {
    if (!whole(values.shortQuantity))
      errors.shortQuantity = "Enter the number of short-term shares.";
    if (!whole(values.longQuantity))
      errors.longQuantity = "Enter the number of long-term shares.";
  } else if (!whole(values.quantity)) {
    errors.quantity = "Enter the number of shares as a positive whole number.";
  }

  if (kind !== "maximum" && !positive(values.buyPrice)) {
    errors.buyPrice =
      "Enter your average buy price as a number greater than zero.";
  }
  if (kind === "sale" && !positive(values.sellPrice)) {
    errors.sellPrice = "Enter the selling price as a number greater than zero.";
  }
  if (kind === "maximum" && !positive(values.sellPrice)) {
    errors.sellPrice =
      "Enter the expected selling price as a number greater than zero.";
  }

  const ltcgUsed = Number(values.ltcgUsed);
  if (values.ltcgUsed !== "" && (!Number.isFinite(ltcgUsed) || ltcgUsed < 0)) {
    errors.ltcgUsed = "Enter a non-negative LTCG allowance amount.";
  } else if (ltcgUsed > ltcgThreshold) {
    errors.ltcgUsed = "This amount cannot be more than ₹1,25,000.";
  }
  const annualIncome = Number(values.annualTaxableIncome);
  if (
    values.annualTaxableIncome !== "" &&
    (!Number.isFinite(annualIncome) || annualIncome < 0)
  ) {
    errors.annualTaxableIncome =
      "Enter a non-negative annual taxable income amount.";
  }

  if (
    values.purchaseDate &&
    values.holdingType !== "mixed" &&
    values.purchaseDate > values.transactionDate
  )
    errors.purchaseDate = "Choose a purchase date no later than the sale date.";
  const q =
    values.holdingType === "mixed"
      ? Number(values.shortQuantity) + Number(values.longQuantity)
      : Number(values.quantity);
  if (q > 1000000)
    errors[values.holdingType === "mixed" ? "shortQuantity" : "quantity"] =
      "Enter at most 10 lakh shares.";
  for (const field of ["buyOrders", "sellOrders"])
    if (Number(values[field]) > Math.min(q, 10000))
      errors[field] =
        "Enter at most 10,000 orders and no more orders than shares.";
  for (const field of ["buyPrice", "sellPrice"])
    if (
      (field === "buyPrice" ? kind !== "maximum" : kind !== "target") &&
      positive(values[field]) &&
      (Number(values[field]) < 0.01 || Number(values[field]) > 10000000)
    )
      errors[field] = "Enter a price from ₹0.01 to ₹1 crore.";
  for (const field of [
    "actualBuyCharges",
    "deductibleBuyCharges",
    "eligibleShortLoss",
    "eligibleLongLoss",
    "basicExemptionShort",
    "basicExemptionLong",
  ]) {
    if (
      kind === "maximum" &&
      ["actualBuyCharges", "deductibleBuyCharges"].includes(field)
    )
      continue;
    const value = values[field];
    if (
      value &&
      (!/^\d+(\.\d{1,2})?$/.test(value) || Number(value) > 1000000000000)
    )
      errors[field] = "Enter a valid non-negative rupee amount.";
  }
  if (kind !== "maximum") {
    if (
      Boolean(values.actualBuyCharges) !== Boolean(values.deductibleBuyCharges)
    )
      errors.deductibleBuyCharges =
        "Enter both total and deductible purchase expenses, including zero if applicable.";
    if (Number(values.deductibleBuyCharges) > Number(values.actualBuyCharges))
      errors.deductibleBuyCharges =
        "Deductible expenses cannot exceed total expenses.";
  }
  if (
    Number(values.basicExemptionShort || 0) +
      Number(values.basicExemptionLong || 0) >
    500000
  )
    errors.basicExemptionLong =
      "Combined unused basic exemption cannot exceed ₹5 lakh; enter only the amount actually available.";
  if (kind === "target" || kind === "maximum") {
    if (!positive(targetValue)) {
      errors.targetValue =
        kind === "target"
          ? "Enter the net-profit target you want to achieve."
          : "Enter the net-profit percentage you require.";
    }
    if (kind === "target" && !["percentage", "amount"].includes(targetType)) {
      errors.targetType =
        "Choose whether your target is a percentage or a rupee amount.";
    }
  }
  return errors;
}

export { toFieldErrors, friendlyNetworkError, validateClient };

// Simple mode is a separate estimation policy, not just a collapsed panel.
// Preserve advanced drafts for later use but never submit them while hidden.
export function effectiveTradeInputs(values, advanced) {
  const result = { ...values };
  if (!advanced) {
    for (const key of [
      "buyOrders",
      "sellOrders",
      "ltcgUsed",
      "annualTaxableIncome",
      "purchaseDate",
      "actualBuyCharges",
      "deductibleBuyCharges",
      "eligibleShortLoss",
      "eligibleLongLoss",
      "basicExemptionShort",
      "basicExemptionLong",
      "tickSize",
    ]) {
      result[key] = initial[key];
    }
  }
  return result;
}
