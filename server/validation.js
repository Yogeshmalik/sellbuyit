import {
  BSE_CHARGE_CATEGORIES,
  BSE_GROUP_MAPPINGS,
  MARKET_RULES,
} from "./rules/marketRules.js";
import { BROKER_IDS } from "./brokers/brokerRules.js";
import { z } from "zod";

const positiveMoney = (label) =>
  z
    .string({ error: `Enter ${label}.` })
    .max(16)
    .regex(/^\d+(\.\d{1,4})?$/, {
      error: `Enter a valid ${label} using numbers only.`,
    })
    .refine((value) => Number(value) >= 0.01 && Number(value) <= 10000000, {
      error: `Enter a ${label} of at least ₹0.01 and no more than ₹1 crore.`,
    });

const nonNegativeMoney = (label, decimals = 2) =>
  z
    .string({ error: `Enter ${label}.` })
    .max(18)
    .regex(new RegExp(`^\\d+(\\.\\d{1,${decimals}})?$`), {
      error: `Enter a valid ${label} using numbers only.`,
    })
    .refine((value) => Number(value) >= 0 && Number(value) <= 1000000000000, {
      error: `${label[0].toUpperCase()}${label.slice(1)} cannot be negative.`,
    });

const optionalMoney = (label) =>
  z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    z
      .string()
      .max(18)
      .regex(/^\d+(\.\d{1,2})?$/, {
        error: `Enter a valid ${label} using numbers only.`,
      })
      .refine((value) => Number(value) <= 1000000000000, {
        error: "Enter an amount no greater than 1 lakh crore.",
      })
      .optional(),
  );

const whole = z
  .union([z.number(), z.string().max(7).regex(/^\d+$/)])
  .transform(Number)
  .pipe(
    z
      .number()
      .int({
        error: "Enter a whole number.",
      })
      .positive({ error: "Enter a number greater than zero." })
      .max(1000000),
  );

const bseGroups = [
  ...Object.keys(BSE_CHARGE_CATEGORIES),
  ...Object.keys(BSE_GROUP_MAPPINGS).filter(
    (key) => typeof BSE_GROUP_MAPPINGS[key] === "string",
  ),
];
const optionalDate = z.preprocess(
  (v) => (v === "" || v == null ? undefined : v),
  z.string().date().optional(),
);
export const saleSchema = z
  .object({
    broker: z.enum(BROKER_IDS, {
      error: "Choose a supported broker.",
    }),
    exchange: z.enum(["NSE", "BSE"], {
      error: "Choose NSE or BSE.",
    }),
    bseGroup: z
      .string()
      .optional()
      .refine((value) => value == null || bseGroups.includes(value), {
        error: "Choose a supported BSE fee category.",
      }),
    holdingType: z.enum(["short", "long", "mixed"], {
      error: "Choose a holding type.",
    }),
    quantity: whole.optional(),
    shortQuantity: whole.optional(),
    longQuantity: whole.optional(),
    buyPrice: positiveMoney("your average buy price").optional(),
    sellPrice: positiveMoney("the selling price").optional(),
    transactionDate: z.string({ error: "Choose the transaction date." }).date({
      error: "Choose a valid transaction date.",
    }),
    purchaseDate: optionalDate,
    actualBuyCharges: optionalMoney("actual total purchase expenses"),
    deductibleBuyCharges: optionalMoney(
      "eligible deductible purchase expenses",
    ),
    eligibleShortLoss: optionalMoney("available short-term loss"),
    eligibleLongLoss: optionalMoney("available long-term loss"),
    basicExemptionShort: optionalMoney(
      "unused basic exemption allocated to short-term gains",
    ),
    basicExemptionLong: optionalMoney(
      "unused basic exemption allocated to long-term gains",
    ),
    tickSize: z.enum(["0.01", "0.05", "0.1", "0.5", "1", "5"]).optional(),
    dpCategory: z.enum(["male", "female"], {
      error: "Choose the DP tariff category.",
    }),
    buyOrders: whole.default(1),
    sellOrders: whole.default(1),
    ltcgUsed: nonNegativeMoney("the LTCG exemption already used").default("0"),
    annualTaxableIncome: optionalMoney(
      "annual taxable income before this sale",
    ),
    targetType: z
      .enum(["percentage", "amount"], {
        error: "Choose a target type.",
      })
      .optional(),
    targetValue: nonNegativeMoney("the target profit", 4)
      .refine((v) => Number(v) > 0, { error: "Enter a positive target." })
      .optional(),
    targetPercent: positiveMoney("the target net profit percentage").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.holdingType === "mixed") {
      if (!data.shortQuantity) {
        ctx.addIssue({
          code: "custom",
          message: "Enter the number of short-term shares.",
          path: ["shortQuantity"],
        });
      }
      if (!data.longQuantity) {
        ctx.addIssue({
          code: "custom",
          message: "Enter the number of long-term shares.",
          path: ["longQuantity"],
        });
      }
    } else if (!data.quantity) {
      ctx.addIssue({
        code: "custom",
        message: "Enter the number of shares.",
        path: ["quantity"],
      });
    }

    if (data.exchange === "BSE" && !data.bseGroup) {
      ctx.addIssue({
        code: "custom",
        message: "Choose the BSE fee category that applies to your stock.",
        path: ["bseGroup"],
      });
    }

    if (data.targetType && !data.targetValue) {
      ctx.addIssue({
        code: "custom",
        message: "Enter the profit target.",
        path: ["targetValue"],
      });
    }
    if (!data.targetType && data.targetValue) {
      ctx.addIssue({
        code: "custom",
        message:
          "Choose whether your target is a percentage or a rupee amount.",
        path: ["targetType"],
      });
    }

    const issue = (path, message) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (data.purchaseDate && data.purchaseDate > data.transactionDate)
      issue(
        "purchaseDate",
        "Choose a purchase date no later than the sale date.",
      );
    if (data.purchaseDate && data.holdingType === "mixed")
      issue(
        "purchaseDate",
        "Leave the single purchase date blank for mixed holdings.",
      );
    if ((data.actualBuyCharges == null) !== (data.deductibleBuyCharges == null))
      issue(
        "deductibleBuyCharges",
        "Enter both total and deductible purchase expenses, including zero if applicable.",
      );
    if (Number(data.deductibleBuyCharges) > Number(data.actualBuyCharges))
      issue(
        "deductibleBuyCharges",
        "Deductible purchase expenses cannot exceed total expenses.",
      );
    const quantity =
      data.holdingType === "mixed"
        ? (data.shortQuantity || 0) + (data.longQuantity || 0)
        : data.quantity || 0;
    if (quantity > 1000000)
      issue("quantity", "Enter at most 10 lakh shares per calculation.");
    for (const key of ["buyOrders", "sellOrders"])
      if (data[key] > Math.min(quantity, 10000))
        issue(
          key,
          "Enter at most 10,000 orders and no more orders than shares.",
        );
    if (
      Number(data.basicExemptionShort || 0) +
        Number(data.basicExemptionLong || 0) >
      500000
    )
      issue(
        "basicExemptionLong",
        "Enter no more than ₹5 lakh of combined unused basic exemption, and only the amount actually available under your regime and age category.",
      );
    const ltcgUsed = Number(data.ltcgUsed || 0);
    if (ltcgUsed > Number(MARKET_RULES.at(-1).tax.ltcgExemption)) {
      ctx.addIssue({
        code: "custom",
        message: "LTCG exemption already used cannot be more than ₹1,25,000.",
        path: ["ltcgUsed"],
      });
    }
  });

export function schemaForCalculation(calculation) {
  return saleSchema.superRefine((data, ctx) => {
    const required =
      calculation === "sale"
        ? ["buyPrice", "sellPrice"]
        : calculation === "target-profit"
          ? ["buyPrice", "targetType", "targetValue"]
          : ["sellPrice", "targetPercent"];
    if (calculation === "maximum-buy-price" && data.actualBuyCharges != null)
      ctx.addIssue({
        code: "custom",
        path: ["actualBuyCharges"],
        message:
          "Use estimated purchase expenses for a hypothetical maximum buying price.",
      });
    for (const key of required)
      if (data[key] == null)
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: `Enter ${key === "targetType" ? "the target type" : key === "targetPercent" || key === "targetValue" ? "your target" : key === "buyPrice" ? "the buying price" : "the selling price"}.`,
        });
  });
}

// Fixed-size comparison: one hypothetical trade across the configured brokers.
// No unbounded client-supplied lists or multiple-day settlement assumptions.
export const comparisonSchema = z
  .object({
    trade: schemaForCalculation("sale").superRefine((trade, ctx) => {
      if (
        trade.exchange !== "NSE" ||
        trade.purchaseDate ||
        trade.actualBuyCharges != null ||
        trade.targetType ||
        trade.targetValue ||
        trade.targetPercent
      ) {
        ctx.addIssue({
          code: "custom",
          message:
            "Use a hypothetical comparison with estimated purchase expenses and no target or historical purchase date.",
        });
      }
    }),
    bseCategory: z.enum(Object.keys(BSE_CHARGE_CATEGORIES)).optional(),
    tradesPerYear: whole.refine((value) => value <= 3650, {
      error: "Enter at most 3650 independent round trips per year.",
    }),
  })
  .strict();

// Stage 5: one security and one demat account. Explicit remaining-lot costs;
// no automatic historical tariff reconstruction or corporate-action assumptions.
const planningAmount = (label) => nonNegativeMoney(label);
const planDate = z
  .string()
  .date()
  .refine((v) => v >= "1900-01-01" && v <= "2099-12-31", {
    error: "Choose a date between 1900 and 2099.",
  });
const contextSchema = z
  .object({
    ltcgUsed: planningAmount("LTCG allowance used").refine(
      (v) => Number(v) <= Number(MARKET_RULES.at(-1).tax.ltcgExemption),
    ),
    annualTaxableIncome: optionalMoney("other annual taxable income"),
    eligibleShortLoss: optionalMoney("eligible short loss"),
    eligibleLongLoss: optionalMoney("eligible long loss"),
    basicExemptionShort: optionalMoney("unused basic exemption for STCG"),
    basicExemptionLong: optionalMoney("unused basic exemption for LTCG"),
  })
  .strict()
  .superRefine((v, ctx) => {
    if (
      Number(v.basicExemptionShort || 0) + Number(v.basicExemptionLong || 0) >
      500000
    )
      ctx.addIssue({
        code: "custom",
        message:
          "Enter no more than ₹5 lakh of combined unused basic exemption.",
      });
  });
const lotSchema = z
  .object({
    acquisitionDate: planDate,
    creditDate: planDate,
    quantity: whole,
    buyValue: planningAmount("remaining purchase value"),
    buyCharges: planningAmount("remaining purchase expenses"),
    deductibleBuyCharges: planningAmount(
      "eligible remaining purchase expenses",
    ),
    taxBasis: optionalMoney("adjusted remaining tax basis"),
  })
  .strict()
  .superRefine((v, ctx) => {
    if (
      v.creditDate < v.acquisitionDate ||
      Number(v.deductibleBuyCharges) > Number(v.buyCharges)
    )
      ctx.addIssue({
        code: "custom",
        message:
          "Check lot dates and deductible expenses; credit cannot precede acquisition and deductible expenses cannot exceed total expenses.",
      });
  });
const planBase = z
  .object({
    mode: z.enum([
      "fifo",
      "wait",
      "prices",
      "cash",
      "recover",
      "average",
      "annual",
      "break-even",
      "repurchase",
    ]),
    transactionDate: planDate,
    broker: z.enum(BROKER_IDS),
    exchange: z.enum(["NSE", "BSE"]),
    bseGroup: z.enum(Object.keys(BSE_CHARGE_CATEGORIES)).optional(),
    dpCategory: z.enum(["male", "female"]),
    sellOrders: whole.default(1),
    tickSize: z.enum(["0.01", "0.05", "0.1", "0.5", "1", "5"]).optional(),
    context: contextSchema,
    lots: z.array(lotSchema).max(30).default([]),
    quantity: whole.optional(),
    sellPrice: positiveMoney("selling price").optional(),
    futureDate: planDate.optional(),
    futurePrice: positiveMoney("future selling price").optional(),
    futureContext: contextSchema.optional(),
    prices: z.array(positiveMoney("scenario price")).min(1).max(15).optional(),
    cashTarget: planningAmount("cash target")
      .refine((v) => Number(v) > 0, { error: "Enter a positive cash target." })
      .optional(),
    cashBasis: z.enum(["broker", "afterTax"]).default("afterTax"),
    newQuantity: whole.optional(),
    newPrice: positiveMoney("new buying price").optional(),
    newOrders: whole.default(1),
    newDate: planDate.optional(),
    shortGain: planningAmount("annual eligible short gain").optional(),
    longGain: planningAmount("annual eligible long gain").optional(),
  })
  .strict();
export const planningSchema = planBase.superRefine((v, ctx) => {
  const issue = (message, path = []) =>
    ctx.addIssue({ code: "custom", message, path });
  if (v.mode === "annual") {
    if (v.shortGain == null || v.longGain == null)
      issue("Enter annual gains, including zero.");
    if (Number(v.context.ltcgUsed) !== 0)
      issue("Enter zero LTCG allowance used for the full annual estimate.");
    return;
  }
  const total = v.lots.reduce((s, l) => s + l.quantity, 0);
  if (total < 1 || total > 1000000)
    issue("Enter between 1 and 10 lakh remaining shares in up to 30 lots.", [
      "lots",
    ]);
  if (v.lots.some((l) => l.creditDate > v.transactionDate))
    issue("Choose lot dates no later than the sale or planning date.", [
      "lots",
    ]);
  if (v.exchange === "BSE" && !v.bseGroup)
    issue("Choose a supported BSE fee category.", ["bseGroup"]);
  if (!["average", "prices"].includes(v.mode) && !v.sellPrice)
    issue("Enter the selling price.", ["sellPrice"]);
  if (
    !["cash", "recover", "average"].includes(v.mode) &&
    (!v.quantity || v.quantity > total || v.sellOrders > v.quantity)
  )
    issue(
      "Enter a sale quantity within your remaining holdings and no fewer than the sell orders.",
      ["quantity"],
    );
  if (v.sellOrders > Math.min(total, 10000) || v.newOrders > 10000)
    issue("Enter no more than 10,000 orders and no more orders than shares.");
  if (
    v.mode === "wait" &&
    (!v.futureDate ||
      v.futureDate <= v.transactionDate ||
      !v.futurePrice ||
      !v.futureContext)
  )
    issue(
      "Choose a later sale date, a hypothetical future price and its tax context.",
    );
  if (v.mode === "prices" && !v.prices) issue("Enter 1 to 15 scenario prices.");
  if (v.mode === "repurchase" && (!v.newDate || v.newDate <= v.transactionDate))
    issue(
      "Choose a new purchase date after the sale date. Same-day square-offs are not supported.",
    );
  if (v.mode === "cash" && !v.cashTarget) issue("Enter the cash target.");
  if (
    ["average", "repurchase"].includes(v.mode) &&
    (!v.newQuantity ||
      !v.newPrice ||
      v.newOrders > v.newQuantity ||
      v.newQuantity + (v.mode === "average" ? total : total - v.quantity) >
        1000000)
  )
    issue(
      "Enter valid new purchase quantity, price and orders (up to 10 lakh total shares).",
    );
});
