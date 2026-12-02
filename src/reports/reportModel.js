import { charges as chargeGlossary, local } from "../content/education.js";
import { supplemental } from "../content/comparisonTariffs.js";
// Report presentation only. Never re-run, round or infer financial amounts here.
export const reportVersion = 1;
export const disclaimer =
  "Independent estimates, not a contract note, tax certificate or investment advice. Income tax is a separate reserve, not normally withheld on a resident equity sale.";
export const excluded =
  "Account maintenance, fund-transfer fees and other unsupported services are excluded from trade calculations unless explicitly modelled. Unknown tariffs are not assumed to be free.";
export const reportNames = {
  sale: ["Stock Sale Report", "Stock-Sale"],
  target: ["Target Profit Report", "Target-Profit"],
  maximum: ["Maximum Buy Report", "Maximum-Buy"],
  comparison: ["Broker Comparison Report", "Broker-Comparison"],
  tariffs: ["Broker Tariffs Report", "Broker-Tariffs"],
  guide: ["Charges Guide", "Charges-Guide"],
  fifo: ["FIFO Stock Sale Report", "FIFO-Stock-Sale"],
  wait: ["Sell or Wait Report", "Sell-or-Wait"],
  prices: ["What-if Prices Report", "What-if-Prices"],
  cash: ["Required Sale Quantity Report", "Required-Sale-Quantity"],
  recover: ["Recover Capital Report", "Recover-Capital"],
  average: ["Averaging Report", "Averaging"],
  annual: ["Annual Capital Gains Estimate", "Annual-Capital-Gains"],
  "break-even": ["Break-even Report", "Break-even"],
  repurchase: ["Repurchase Report", "Repurchase"],
};
export function reportTime(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return {
    stamp: `${parts.year}-${parts.month}-${parts.day}_${parts.hour}-${parts.minute}-${parts.second}-IST`,
    label: `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}:${parts.second} IST`,
    iso: date.toISOString(),
  };
}
export function reportFilename(kind, time, extension) {
  if (
    !Object.hasOwn(reportNames, kind) ||
    !["pdf", "csv", "png", "json"].includes(extension)
  )
    throw new Error("Unsupported report format.");
  return `SellBuyIt-${reportNames[kind][1]}-${time.stamp}.${extension}`;
}
const labels = {
  transaction: "Trade details",
  values: "Transaction values",
  result: "Calculation output",
  tax: "Income tax estimate",
  charges: "Trading charges",
  items: "Individual trading charges",
  allocation: "FIFO allocation and remaining shares",
  sources: "Sources & Rules",
  source: "Source",
  taxReference: "Tax law reference",
  warnings: "Calculation assumptions",
  calculation: "Calculation breakdown",
  current: "Sell today",
  future: "Sell on future date",
  samePrice: "Future sale at today's price",
  equivalent: "Equivalent future selling price",
  found: "Verified candidate quantity",
  breakEven: "Break-even selling price",
  solver: "Solver limitations",
  rows: "Scenario results",
  groups: "Tax groups",
  purchase: "New purchase",
  ruleSet: "Sale rules",
  purchaseRuleSet: "Purchase rules",
  ruleRevision: "Rule revision",
  buyValue: "Buy value",
  sellValue: "Sell value",
  acquisitionCost: "Total acquisition cost",
  grossProfit: "Gross profit / loss",
  profitBeforeTax: "Profit before tax",
  brokerProceeds: "Estimated broker proceeds (before income tax)",
  afterTaxProceeds: "After estimated tax reserve",
  netProfit: "Net profit / loss",
  totalTax: "Total estimated tax",
  returnPercentage: "Return",
  buyTotal: "Purchase charges",
  sellTotal: "Selling charges",
  total: "Total",
  amount: "Amount",
  rate: "Rate",
  base: "Base",
  lastVerified: "Last reviewed",
  effectiveFrom: "Configured from",
  name: "Name",
  url: "Source URL",
  annualTaxableIncome: "Other annual taxable income",
  ltcgUsed: "LTCG exemption already used",
  stcg: "STCG",
  ltcg: "LTCG",
  stcgTax: "STCG tax",
  ltcgTax: "LTCG tax",
  stcgRate: "STCG rate",
  ltcgRate: "LTCG rate",
  ltcgExemption: "LTCG exemption",
  taxableStcg: "Taxable STCG",
  taxableLtcg: "Taxable LTCG",
  dpCategory: "DP tariff category",
  bseGroup: "BSE fee category",
  index: "Lot index (zero-based)",
  applies: "Applies",
  reason: "Reason",
  rounding: "Rounding",
  side: "Side",
  targetValue: "Target value",
  targetPercent: "Target net profit %",
  targetType: "Target profit type",
  annualTradingCharges: "Annual trading charges",
  buyCharges: "Purchase charges",
  sellOrders: "Sell orders",
  buyOrders: "Buy orders",
  cashBasis: "Cash basis",
  eligibleDate: "First long-term date",
  creditDate: "Demat credit date",
  acquisitionDate: "Acquisition date",
  transactionDate: "Transaction date",
  remaining: "Shares remaining",
  sold: "Shares sold",
  quantity: "Quantity",
};
const label = (key) =>
  labels[key] ??
  key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
const moneyKeys = new Set([
  "buyValue",
  "sellValue",
  "acquisitionCost",
  "grossProfit",
  "profitBeforeTax",
  "brokerProceeds",
  "netSaleProceeds",
  "afterTaxProceeds",
  "netProfit",
  "totalTax",
  "buyTotal",
  "sellTotal",
  "total",
  "amount",
  "base",
  "stcg",
  "ltcg",
  "stcgTax",
  "ltcgTax",
  "ltcgExemption",
  "ltcgAnnualThreshold",
  "taxableStcg",
  "taxableLtcg",
  "surcharge",
  "cess",
  "incomeTax",
  "buyPrice",
  "sellPrice",
  "price",
  "tickSize",
  "buyCharges",
  "deductibleBuyCharges",
  "taxBasis",
  "capitalGain",
  "saleValue",
  "sellDeductible",
  "value",
  "fees",
  "target",
  "averageCost",
  "existingCost",
  "combinedCost",
  "cashRemaining",
  "afterReserve",
  "annualTradingCharges",
  "splitDifference",
  "singleOrderCharges",
  "annualTaxableIncome",
  "ltcgUsed",
  "eligibleShortLoss",
  "eligibleLongLoss",
  "basicExemptionShort",
  "basicExemptionLong",
  "shortLossAgainstShort",
  "shortLossAgainstLong",
  "longLossUsed",
  "futurePrice",
  "newPrice",
  "cashTarget",
  "shortGain",
  "longGain",
  "difference",
  "exemption",
  "breakEvenPrice",
  "shortGain",
  "longGain",
  "basicShort",
  "basicLong",
]);
const percentKeys = new Set([
  "returnPercentage",
  "targetPercent",
  "recoveryPercent",
  "equivalentChange",
]);
const numeric = /^-?\d+(?:\.\d+)?$/;
export function displayValue(key, value, t = (x) => x) {
  if (value == null || value === "") return "-";
  if (typeof value === "boolean") return t(value ? "Yes" : "No");
  const str = String(value);
  if (numeric.test(str) && moneyKeys.has(key))
    return str.startsWith("-") ? `-₹${str.slice(1)}` : `₹${str}`;
  if (numeric.test(str) && percentKeys.has(key)) return `${str}%`;
  if (key === "rate" || key.endsWith("Rate"))
    return `${str}${numeric.test(str) ? " " + t("(decimal rate)") : ""}`;
  return t(str);
}
const section = (title, rows) => ({ title, headers: ["Item", "Value"], rows });
const record = (title, obj, t) =>
  section(
    title,
    Object.entries(obj ?? {})
      .filter(([, v]) => v == null || typeof v !== "object")
      .map(([k, v]) => [t(label(k)), displayValue(k, v, t)]),
  );
function arrayTitle(item, index, t) {
  return (
    item?.name ??
    item?.id ??
    (item?.price != null
      ? `${t("Selling price")} ₹${item.price}`
      : `${t("Entry")} ${index + 1}`)
  );
}
function walk(title, value, t, sections) {
  if (value == null || typeof value !== "object") {
    sections.push(section(title, [[t("Value"), displayValue("", value, t)]]));
    return;
  }
  if (Array.isArray(value)) {
    if (!value.length) return;
    if (value.every((v) => v == null || typeof v !== "object")) {
      sections.push(
        section(
          title,
          value.map((v, i) => [
            `${t("Entry")} ${i + 1}`,
            displayValue("", v, t),
          ]),
        ),
      );
      return;
    }
    // Repeated structured financial records stay individually labelled; no table cells clipped on A4.
    value.forEach((item, i) =>
      walk(`${title} - ${arrayTitle(item, i, t)}`, item, t, sections),
    );
    return;
  }
  const rows = record(title, value, t).rows;
  if (rows.length) sections.push(section(title, rows));
  for (const [key, child] of Object.entries(value))
    if (child !== null && typeof child === "object")
      walk(`${title} / ${t(label(key))}`, child, t, sections);
}
function chargeTable(title, items, t, language) {
  const glossaryKey = (name) =>
    name.startsWith("Brokerage")
      ? "Brokerage"
      : name.startsWith("STT")
        ? "STT"
        : name.startsWith("Exchange transaction")
          ? "Exchange transaction fee"
          : name.startsWith("SEBI")
            ? "SEBI turnover fee"
            : name.startsWith("IPFT")
              ? "IPFT / IPF"
              : name.startsWith("Stamp duty")
                ? "Stamp duty"
                : name.startsWith("DP")
                  ? "DP fee"
                  : name.startsWith("GST")
                    ? "GST"
                    : null;
  return {
    title,
    headers: [
      "Component",
      "Rate and base",
      "Amount",
      "Recipient and timing",
      "Details and source",
    ],
    rows: items.map((i) => {
      const glossary = chargeGlossary.find(
        (row) => row[0][0] === glossaryKey(i.name),
      );
      return [
        [t(i.name), t(i.side ?? "-")].join(" · "),
        `${displayValue("rate", i.rate, t)} / ${displayValue("base", i.base, t)}`,
        displayValue("amount", i.amount, t),
        glossary
          ? [local(language, glossary[1]), local(language, glossary[2])].join(
              " · ",
            )
          : t("See actual purchase records"),
        [
          i.applies === false ? t("Not applied") : null,
          i.reason && t(i.reason),
          i.rounding && t(i.rounding),
          i.source?.name,
          i.source?.url,
          i.effectiveFrom && `${t("Configured from")}: ${i.effectiveFrom}`,
          i.source?.lastVerified &&
            `${t("Last reviewed")}: ${i.source.lastVerified}`,
        ]
          .filter(Boolean)
          .join("\n") || "-",
      ];
    }),
  };
}
function calculation(title, c, t, sections, language) {
  for (const [key, obj] of [
    ["result", c.result],
    ["values", c.values],
    ["transaction", c.transaction],
    ["tax", c.tax],
  ]) {
    if (!obj) continue;
    const { estimate, ...clean } = obj; // estimate duplicates the authoritative warnings array.
    void estimate;
    walk(`${title} / ${t(label(key))}`, clean, t, sections);
  }
  if (c.charges) {
    sections.push(record(`${title} / ${t("Trading charges")}`, c.charges, t));
    if (c.charges.items?.length)
      sections.push(
        chargeTable(
          `${title} / ${t("Individual trading charges")}`,
          c.charges.items,
          t,
          language,
        ),
      );
  }
}
function walkResults(title, value, t, sections, language) {
  if (!value || typeof value !== "object") {
    walk(title, value, t, sections);
    return;
  }
  if (value.result && value.charges && value.transaction) {
    calculation(title, value, t, sections, language);
    return;
  }
  if (Array.isArray(value)) {
    if (!value.length) return;
    if (value.every((x) => x == null || typeof x !== "object")) {
      walk(title, value, t, sections);
      return;
    }
    value.forEach((v, i) =>
      walkResults(
        `${title} - ${arrayTitle(v, i, t)}`,
        v,
        t,
        sections,
        language,
      ),
    );
    return;
  }
  const rows = record(title, value, t).rows;
  if (rows.length) sections.push(section(title, rows));
  for (const [k, v] of Object.entries(value))
    if (v && typeof v === "object") {
      if (k === "allocation" && Array.isArray(v) && v.length) {
        for (const keys of [
          [
            "index",
            "acquisitionDate",
            "creditDate",
            "quantity",
            "sold",
            "remaining",
            "holding",
          ],
          ["index", "eligibleDate", "daysToLongTerm", "buyValue", "taxBasis"],
          [
            "index",
            "buyCharges",
            "deductibleBuyCharges",
            "saleValue",
            "sellDeductible",
            "capitalGain",
          ],
        ]) {
          sections.push({
            title: `${title} / ${t(label(k))}`,
            headers: keys.map((key) => label(key)),
            rows: v.map((l) => keys.map((key) => displayValue(key, l[key], t))),
          });
        }
      } else if (
        k === "items" &&
        Array.isArray(v) &&
        v.every((i) => i?.name && Object.hasOwn(i, "amount"))
      )
        sections.push(chargeTable(`${title} / ${t(label(k))}`, v, t, language));
      else walkResults(`${title} / ${t(label(k))}`, v, t, sections, language);
    }
}
export function makeReport({
  kind,
  inputs,
  data,
  extraSections = [],
  t = (x) => x,
  language = "en",
  date = new Date(),
}) {
  const name = Object.hasOwn(reportNames, kind) ? reportNames[kind] : null;
  if (!name) throw new Error("Unknown report type.");
  const time = reportTime(date);
  const sections = [];
  if (inputs) walk(t("Submitted inputs"), inputs, t, sections);
  if (data?.rows && ["comparison", "prices"].includes(kind)) {
    sections.push({
      title: t("Scenario results"),
      headers: [
        kind === "comparison" ? "Broker / Exchange" : "Selling price",
        "Trading charges",
        "Estimated income tax",
        "Broker proceeds",
        "Net profit / loss",
        "Return",
      ],
      rows: data.rows.map((row) => {
        const c = row.calculation;
        return [
          kind === "comparison"
            ? `${row.broker} / ${row.exchange}`
            : displayValue("price", row.price, t),
          ...(row.unavailable
            ? [
                t("Tariff not configured for this date. Coverage from") +
                  " " +
                  row.supportedFrom,
                "-",
                "-",
                "-",
                "-",
              ]
            : [
                displayValue("total", c?.charges?.total, t),
                displayValue("totalTax", c?.tax?.totalTax, t),
                displayValue("brokerProceeds", c?.result?.brokerProceeds, t),
                displayValue("netProfit", c?.result?.netProfit, t),
                displayValue(
                  "returnPercentage",
                  c?.result?.returnPercentage,
                  t,
                ),
              ]),
        ];
      }),
    });
  }
  if (data) walkResults(t("Calculation output"), data, t, sections, language);
  if (data) {
    const ids =
      kind === "comparison"
        ? [...new Set((data.rows ?? []).map((row) => row.broker))]
        : [inputs?.broker];
    const entries = ids
      .filter((id) => Object.hasOwn(supplemental, id))
      .map((id) => [id, supplemental[id]]);
    if (entries.length) {
      sections.push({
        title: t("Separate account and fund-transfer costs (not included)"),
        headers: [
          "Broker",
          "AMC",
          "Bank to broker",
          "Broker to bank",
          "Other services / conditions",
        ],
        rows: entries.map(([id, entry]) => [
          id,
          ...["amc", "deposit", "withdraw", "service"].map((key) =>
            t(entry[key] ?? "Not verified - check broker"),
          ),
        ]),
      });
      sections.push({
        title: t("Separate service fee sources"),
        headers: ["Source", "Source URL", "Last reviewed"],
        rows: entries
          .flatMap(([, entry]) =>
            entry.sources.map((s) => [s.name, s.url, s.lastVerified ?? "-"]),
          )
          .filter((row, i, all) => all.findIndex((r) => r[1] === row[1]) === i),
      });
    }
  }
  sections.push(...extraSections);
  return {
    kind,
    title: t(name[0]),
    time,
    version: reportVersion,
    sections: sections
      .filter((s) => s.rows.length)
      .map((s) => ({ ...s, headers: s.headers.map(t) })),
    notices: [
      t(disclaimer),
      t(excluded),
      t(
        data
          ? "Amounts are copied from the calculation response. Rule review dates are not the report date. Decimal rates are fractions, for example 0.001 = 0.1%. Recalculation may differ if rules change."
          : "Published reference, not a trade calculation. Rule review dates are not the report date. Check official sources before relying on these figures.",
      ),
    ],
  };
}
// Prevent spreadsheet formula execution. Pure signed numbers remain numeric.
export function csvCell(value) {
  const text = String(value ?? "");
  // Ignore leading whitespace and ASCII controls when detecting formula prefixes.
  let start = 0;
  while (
    start < text.length &&
    (text.charCodeAt(start) <= 31 || /\s/.test(text[start]))
  ) {
    start += 1;
  }
  const safe =
    (/^[=+\-@＝＋－＠]/.test(text.slice(start)) ||
      /^[\t\r\n]/.test(text)) &&
    !numeric.test(text)
      ? `'${text}`
      : text;
  return `"${safe.replaceAll('"', '""')}"`;
}
export function reportCsv(report) {
  const rows = [
    ["SellBuyIt", report.title],
    ["Generated", report.time.label],
    ["Report format", report.version],
    ...report.notices.map((n) => ["Notice", n]),
    [],
    ["Section", "Row", "Field", "Value"],
  ];
  for (const s of report.sections)
    s.rows.forEach((r, i) =>
      r.forEach((v, j) => rows.push([s.title, i + 1, s.headers[j], v])),
    );
  return "\ufeff" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
}
