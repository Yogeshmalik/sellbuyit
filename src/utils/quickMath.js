import Decimal from "decimal.js";
const operators = new Set(["+", "−", "×", "÷"]);
// Arithmetic only; no eval, dynamic code or financial API requests.
export function quickMath(left, right, operator) {
  if (
    !operators.has(operator) ||
    ![left, right].every(
      (v) => typeof v === "string" && /^-?\d{1,24}(\.\d{0,24})?$/.test(v),
    )
  )
    return null;
  try {
    const a = new Decimal(left),
      b = new Decimal(right);
    if (operator === "÷" && b.isZero()) return null;
    const result =
      operator === "+"
        ? a.plus(b)
        : operator === "−"
          ? a.minus(b)
          : operator === "×"
            ? a.times(b)
            : a.div(b);
    if (!result.isFinite() || result.abs().gte("1e24")) return null;
    return result.toDecimalPlaces(12).toFixed();
  } catch {
    return null;
  }
}
