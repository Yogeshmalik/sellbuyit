// Stage 7: display-only derivations of existing API amounts. No rates or tax formulas.
// Reconcile integer paise rather than floating-point rupees; reject blank/invalid input.
export function toPaise(value, signed = false) {
  const text = String(value ?? "").trim();
  if (
    !/^-?\d{1,13}(?:\.\d{1,2})?$/.test(text) ||
    (!signed && text.startsWith("-"))
  )
    return null;
  const [whole, fraction = ""] = text.replace(/^-/, "").split(".");
  return (
    (BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"))) *
    (text.startsWith("-") ? -1n : 1n)
  );
}
export function moneyText(paise) {
  const absolute = paise < 0n ? -paise : paise;
  return `${paise < 0n ? "-" : ""}${absolute / 100n}.${String(absolute % 100n).padStart(2, "0")}`;
}
function percent(numerator, denominator) {
  if (denominator <= 0n) return null;
  return moneyText((numerator * 10000n + denominator / 2n) / denominator);
}
export function moneyReview(calculation) {
  const { values, charges, tax, result } = calculation;
  if (!values || !charges || !tax || !result || !Array.isArray(charges.items))
    return null;
  const required = [
    values.buyValue,
    values.sellValue,
    values.acquisitionCost,
    charges.buyTotal,
    charges.sellTotal,
    charges.total,
    tax.totalTax,
    result.brokerProceeds,
    result.afterTaxProceeds,
    result.netProfit,
    values.grossProfit,
  ];
  const parsed = required.map((value) => toPaise(value, true));
  if (parsed.some((value) => value === null)) return null;
  const [
    buy,
    sale,
    cost,
    buyFees,
    sellFees,
    fees,
    reserve,
    proceeds,
    after,
    net,
    gross,
  ] = parsed;
  const brokerageRows = charges.items.filter((row) =>
    row.name.startsWith("Brokerage - "),
  );
  const brokerageAmounts = brokerageRows.map((row) => toPaise(row.amount));
  const brokerage =
    brokerageRows.length === 2 &&
    brokerageAmounts.every((value) => value !== null)
      ? brokerageAmounts.reduce((a, b) => a + b, 0n)
      : null;
  const sellParts = [sellFees, reserve, after];
  // A stacked bar is only meaningful when every part is non-negative and reconciles.
  const flow =
    sale > 0n &&
    sellParts.every((value) => value >= 0n) &&
    sellParts.reduce((a, b) => a + b, 0n) === sale
      ? sellParts.map((value) => (Number(value) / Number(sale)) * 100)
      : null;
  return {
    acquisitionCost: moneyText(cost),
    gross: moneyText(gross),
    net: moneyText(net),
    fees: moneyText(fees),
    buyFees: moneyText(buyFees),
    sellFees: moneyText(sellFees),
    reserve: moneyText(reserve),
    proceeds: moneyText(proceeds),
    after: moneyText(after),
    sale: moneyText(sale),
    feesPercent: percent(fees, cost),
    feesShareOfGross: percent(fees, gross),
    brokerage: brokerage === null ? null : moneyText(brokerage),
    otherFees: brokerage === null ? null : moneyText(fees - brokerage),
    flow,
    reconciles:
      buy + buyFees === cost &&
      buyFees + sellFees === fees &&
      sale - buy === gross &&
      sale - sellFees === proceeds &&
      proceeds - reserve === after &&
      after - cost === net,
  };
}
export function statementRows(calculation) {
  // Compare each configured line separately, including separately debited DP/GST.
  return calculation.charges.items.map((item, index) => ({
    id: `fee-${index}`,
    label: item.name,
    expected: item.amount,
    side: item.side,
  }));
}
export function reconcileRows(rows, entries) {
  let count = 0,
    actual = 0n,
    expected = 0n,
    invalid = 0;
  const details = rows.map((row) => {
    const reference = toPaise(row.expected),
      raw = entries[row.id] ?? "",
      entered = toPaise(raw);
    if (!String(raw).trim())
      return { ...row, status: "Not entered", difference: null };
    if (entered === null || reference === null) {
      invalid++;
      return { ...row, status: "Invalid amount", difference: null };
    }
    count++;
    actual += entered;
    expected += reference;
    const difference = entered - reference;
    return {
      ...row,
      status: difference === 0n ? "Matches estimate" : "Different - review",
      difference: moneyText(difference),
    };
  });
  return {
    details,
    count,
    invalid,
    actual: moneyText(actual),
    expected: moneyText(expected),
    difference: moneyText(actual - expected),
    complete: rows.length > 0 && count === rows.length,
    bySide: Object.fromEntries(
      ["buy", "sell"].map((side) => {
        const valid = details.filter(
          (row) => row.side === side && row.difference !== null,
        );
        const expectedSide = valid.reduce(
          (total, row) => total + toPaise(row.expected),
          0n,
        );
        const actualSide =
          expectedSide +
          valid.reduce(
            (total, row) => total + toPaise(row.difference, true),
            0n,
          );
        return [
          side,
          {
            count: valid.length,
            expected: moneyText(expectedSide),
            actual: moneyText(actualSide),
            difference: moneyText(actualSide - expectedSide),
          },
        ];
      }),
    ),
  };
}
// Illustrative purchasing-power/benchmark math only, using a user-supplied duration
// and annual effective rates. Not an investment or income-tax calculation.
export function comparePurchasingPower(
  cost,
  proceeds,
  months,
  inflation,
  benchmark,
) {
  const start = toPaise(cost),
    end = toPaise(proceeds, true);
  const numeric = (v) =>
    /^-?\d{1,3}(?:\.\d{1,2})?$/.test(String(v).trim()) ? Number(v) : NaN;
  const m = numeric(months),
    i = numeric(inflation),
    b = numeric(benchmark);
  if (
    start === null ||
    start <= 0n ||
    end === null ||
    end < 0n ||
    !Number.isInteger(m) ||
    m < 1 ||
    m > 360 ||
    !Number.isFinite(i) ||
    i < 0 ||
    i > 30 ||
    !Number.isFinite(b) ||
    b < -50 ||
    b > 50
  )
    return null;
  const startRupees = Number(start) / 100,
    endRupees = Number(end) / 100;
  const real = endRupees / Math.pow(1 + i / 100, m / 12),
    alternative = startRupees * Math.pow(1 + b / 100, m / 12);
  const results = [
    real,
    real - startRupees,
    alternative,
    endRupees - alternative,
  ];
  if (results.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e13 - 1))
    return null;
  const display = (value) => value.toFixed(2).replace(/^-0\.00$/, "0.00");
  return {
    realProceeds: display(real),
    realProfit: display(real - startRupees),
    alternative: display(alternative),
    difference: display(endRupees - alternative),
  };
}
export const reminderTypes = [
  "Review trade",
  "Check long-term eligibility",
  "Check broker settlement",
  "Review tax obligations",
];
export function validReminderDate(date) {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(date)) return false;
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === date;
}
// All-day calendar event; no trade amount, stock, account details, or automatic alarm.
export function calendarEvent(date, type, now = new Date()) {
  if (
    !validReminderDate(date) ||
    !reminderTypes.includes(type) ||
    !Number.isFinite(now.getTime())
  )
    throw new Error("Choose a valid reminder date.");
  const uid =
    globalThis.crypto?.randomUUID?.() ??
    `${now.getTime()}-${Math.random().toString(36).slice(2)}`;
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SellBuyIt//Trade Review//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${uid}@sellbuyit.vercel.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${date.replace(/-/g, "")}`,
    `SUMMARY:SellBuyIt - ${type}`,
    "DESCRIPTION:User-selected review date. Verify applicable dates independently.",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map((line) =>
      line.length <= 75 ? line : line.slice(0, 75) + "\r\n " + line.slice(75),
    )
    .join("\r\n");
}
