// Untrusted imports are allowlisted and bounded. A scenario is never a trusted result.
import { BROKER_IDS } from "../../server/brokers/brokerRules.js";
import { BSE_CATEGORIES } from "../utils/bseCategories.js";
export const scenarioVersion = 1;
export const routes = {
  sale: "/calculator",
  target: "/target-profit",
  maximum: "/maximum-buy-price",
  comparison: "/compare",
  planning: "/trade-planning",
};
const validKinds = Object.keys(routes);
const baseFields = [
  "broker",
  "exchange",
  "bseGroup",
  "holdingType",
  "quantity",
  "shortQuantity",
  "longQuantity",
  "buyPrice",
  "sellPrice",
  "transactionDate",
  "purchaseDate",
  "dpCategory",
  "buyOrders",
  "sellOrders",
  "ltcgUsed",
  "annualTaxableIncome",
  "actualBuyCharges",
  "deductibleBuyCharges",
  "eligibleShortLoss",
  "eligibleLongLoss",
  "basicExemptionShort",
  "basicExemptionLong",
  "tickSize",
  "targetType",
  "targetValue",
  "targetPercent",
];
const publicFields = [
  "broker",
  "exchange",
  "bseGroup",
  "holdingType",
  "quantity",
  "shortQuantity",
  "longQuantity",
  "buyPrice",
  "sellPrice",
  "buyOrders",
  "sellOrders",
  "tickSize",
];
const contextFields = [
  "ltcgUsed",
  "annualTaxableIncome",
  "eligibleShortLoss",
  "eligibleLongLoss",
  "basicExemptionShort",
  "basicExemptionLong",
];
const planFields = [
  "mode",
  "broker",
  "exchange",
  "bseGroup",
  "transactionDate",
  "dpCategory",
  "sellOrders",
  "tickSize",
  "sellPrice",
  "quantity",
  "futureDate",
  "futurePrice",
  "cashBasis",
  "cashTarget",
  "newPrice",
  "newQuantity",
  "newOrders",
  "newDate",
  "shortGain",
  "longGain",
];
const lotFields = [
  "acquisitionDate",
  "creditDate",
  "quantity",
  "buyValue",
  "buyCharges",
  "deductibleBuyCharges",
  "taxBasis",
];
const enums = {
  broker: BROKER_IDS,
  exchange: ["NSE", "BSE"],
  bseGroup: BSE_CATEGORIES.map(([id]) => id),
  bseCategory: BSE_CATEGORIES.map(([id]) => id),
  holdingType: ["short", "long", "mixed"],
  dpCategory: ["male", "female"],
  targetType: ["percentage", "amount"],
  mode: [
    "fifo",
    "wait",
    "prices",
    "cash",
    "recover",
    "average",
    "annual",
    "break-even",
    "repurchase",
  ],
  cashBasis: ["afterTax", "broker"],
};
const object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const numberPattern = /^\d+(?:\.\d+)?$/;
function fail() {
  throw new Error("Invalid or unsupported scenario file or link.");
}
function safeValue(key, v) {
  if (v === undefined || v === null) return undefined;
  if (typeof v !== "string" && typeof v !== "number") return fail();
  const s = String(v);
  if (s.length > 32) return fail();
  if (s === "") return s;
  if (Object.hasOwn(enums, key)) {
    if (!enums[key].includes(s)) return fail();
    return s;
  }
  if (/date$/i.test(key)) {
    if (
      !datePattern.test(s) ||
      !Number.isFinite(Date.parse(s)) ||
      new Date(s).toISOString().slice(0, 10) !== s
    )
      return fail();
    return s;
  }
  if (!numberPattern.test(s) || s.length > 24) return fail();
  return s;
}
function pick(raw, fields) {
  if (!object(raw)) return fail();
  const out = {};
  for (const key of fields)
    if (Object.hasOwn(raw, key)) {
      const v = safeValue(key, raw[key]);
      if (v !== undefined) out[key] = v;
    }
  return out;
}
export function cleanInputs(kind, raw, { publicOnly = false } = {}) {
  if (!validKinds.includes(kind) || !object(raw)) return fail();
  if (publicOnly) {
    if (!["sale", "target", "maximum"].includes(kind)) return fail();
    return pick(
      raw,
      publicFields.filter(
        (k) =>
          !(kind === "target" && k === "sellPrice") &&
          !(kind === "maximum" && k === "buyPrice") &&
          !(raw.holdingType === "mixed" && k === "quantity") &&
          !(
            raw.holdingType !== "mixed" &&
            ["shortQuantity", "longQuantity"].includes(k)
          ),
      ),
    );
  }
  if (kind === "comparison")
    return {
      trade: pick(
        raw.trade,
        baseFields.filter(
          (k) => !["targetType", "targetValue", "targetPercent"].includes(k),
        ),
      ),
      ...pick(raw, ["bseCategory", "tradesPerYear"]),
    };
  if (kind === "planning") {
    const input = pick(raw, planFields);
    if (!input.mode) return fail();
    if (!Array.isArray(raw.lots) || raw.lots.length > 30) return fail();
    input.lots = raw.lots.map((l) => pick(l, lotFields));
    input.context = pick(raw.context ?? {}, contextFields);
    if (raw.futureContext !== undefined)
      input.futureContext = pick(raw.futureContext, contextFields);
    if (raw.prices !== undefined) {
      if (!Array.isArray(raw.prices) || raw.prices.length > 15) return fail();
      input.prices = raw.prices.map((v) => safeValue("price", v) ?? fail());
    }
    return input;
  }
  return pick(
    raw,
    baseFields.filter(
      (k) =>
        !(
          kind === "sale" &&
          ["targetType", "targetValue", "targetPercent"].includes(k)
        ) &&
        !(kind === "target" && ["sellPrice", "targetPercent"].includes(k)) &&
        !(
          kind === "maximum" &&
          [
            "buyPrice",
            "targetType",
            "targetValue",
            "actualBuyCharges",
            "deductibleBuyCharges",
          ].includes(k)
        ),
    ),
  );
}
function ruleProvenance(data) {
  const records = [];
  const add = (entry) => {
    if (entry && Object.keys(entry).length) records.push(entry);
  };
  function visit(value) {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (value.transaction?.ruleSet) {
      const x = value.transaction;
      add({
        ruleSet: x.ruleSet,
        purchaseRuleSet: x.purchaseRuleSet,
        ruleRevision: x.ruleRevision,
        taxReference: x.taxReference,
      });
    }
    if (value.source?.url)
      add({
        url: value.source.url,
        lastVerified: value.source.lastVerified,
        effectiveFrom: value.effectiveFrom ?? value.source.effectiveFrom,
      });
    if (Array.isArray(value.sources))
      for (const source of value.sources)
        if (source?.url)
          add({
            url: source.url,
            lastVerified: source.lastVerified,
            effectiveFrom: source.effectiveFrom,
          });
    for (const child of Object.values(value)) visit(child);
  }
  visit(data);
  return [...new Map(records.map((r) => [JSON.stringify(r), r])).values()];
}
export function makeScenario(kind, inputs, time, data) {
  return {
    format: "SellBuyIt scenario",
    version: scenarioVersion,
    kind,
    generatedAt: time.iso,
    inputs: cleanInputs(kind, inputs),
    previousRules: ruleProvenance(data),
  };
}
export function parseScenario(text, expectedKind) {
  if (typeof text !== "string" || text.length > 100000) return fail();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return fail();
  }
  if (
    !object(data) ||
    data.format !== "SellBuyIt scenario" ||
    data.version !== scenarioVersion ||
    data.kind !== expectedKind
  )
    return fail();
  return cleanInputs(expectedKind, data.inputs);
}
// Fragment contents never include annual income, losses, dates, historical charges or targets.
// They are still readable by anyone with the link. No auto-submit or persistent storage.
export function scenarioUrl(origin, kind, inputs) {
  const clean = cleanInputs(kind, inputs, { publicOnly: true });
  return `${origin}${routes[kind]}#scenario=${encodeURIComponent(JSON.stringify({ v: scenarioVersion, kind, inputs: clean }))}`;
}
export function parseScenarioFragment(hash, kind) {
  if (typeof hash !== "string" || !hash.startsWith("#scenario=")) return null;
  if (hash.length > 4000) return fail();
  let data;
  try {
    data = JSON.parse(decodeURIComponent(hash.slice(10)));
  } catch {
    return fail();
  }
  if (!object(data) || data.v !== scenarioVersion || data.kind !== kind)
    return fail();
  return cleanInputs(kind, data.inputs, { publicOnly: true });
}
