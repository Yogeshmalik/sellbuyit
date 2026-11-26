import {
  planningSchema,
  comparisonSchema,
  schemaForCalculation,
} from "../validation.js";
import {
  enrichSale,
  solvePrice,
  solveTargetReturn,
  solveMaximumBuyForReturn,
} from "./engine.js";

import { planTrade } from "./planning.js";
import { compareTrade } from "./comparison.js";

const calculations = new Set([
  "planning",
  "compare",
  "sale",
  "target-profit",
  "maximum-buy-price",
]);
const send = (res, status, error) =>
  res.status(status).json({ success: false, error });
const safeMessage = (error) => {
  const message =
    typeof error?.message === "string" ? error.message.trim() : "";
  return /^(Enter |Choose |This profit target cannot be reached|The target return cannot be achieved|The expected selling price must be greater than|We don't have |This broker's |This price calculation is not supported)/i.test(
    message,
  )
    ? message
    : "We couldn't complete the calculation right now. Please check your entries and try again.";
};

// Shared by local Express and production Vercel. Never log the request body.
export function handleCalculation(req, res, calculation) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, {
      code: "METHOD_NOT_ALLOWED",
      message: "This action is not available for this request.",
    });
  }
  if (!calculations.has(calculation))
    return send(res, 404, {
      code: "NOT_FOUND",
      message: "The requested calculator service was not found.",
    });
  const contentType = req.headers?.["content-type"];
  if (contentType && !/^application\/json(?:\s*;|$)/i.test(contentType))
    return send(res, 415, {
      code: "INVALID_REQUEST",
      message: "Send a JSON request.",
    });
  const body = req.body;
  if (
    Number(req.headers?.["content-length"]) > 20480 ||
    (body && Buffer.byteLength(JSON.stringify(body), "utf8") > 20480)
  )
    return send(res, 413, {
      code: "INVALID_REQUEST",
      message: "The request is too large.",
    });
  const parsed = (
    calculation === "planning"
      ? planningSchema
      : calculation === "compare"
        ? comparisonSchema
        : schemaForCalculation(calculation)
  ).safeParse(body ?? {});
  if (!parsed.success)
    return send(res, 400, {
      code: "INVALID_REQUEST",
      message: parsed.error.issues[0].message,
      fields: parsed.error.flatten().fieldErrors,
    });
  const data = parsed.data;
  try {
    const result =
      calculation === "planning"
        ? planTrade(data)
        : calculation === "compare"
          ? compareTrade(data)
          : calculation === "sale"
            ? enrichSale(data)
            : calculation === "maximum-buy-price"
              ? solveMaximumBuyForReturn(data, data.targetPercent)
              : data.targetType === "amount"
                ? solvePrice(data, data.targetValue, "sell")
                : solveTargetReturn(data, data.targetValue);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return send(res, 422, {
      code: "CALCULATION_UNAVAILABLE",
      message: safeMessage(error),
    });
  }
}
