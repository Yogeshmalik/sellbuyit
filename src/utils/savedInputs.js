import { BROKER_IDS } from "../../server/brokers/brokerRules.js";
import { BSE_CATEGORIES } from "./bseCategories.js";

// Explicit opt-in only. Keep results, dates, tax details and target settings out
// of persistent storage so they cannot become stale or be exposed on this device.
const key = "sellbuyit.trade-inputs.v1";
const choices = {
  broker: BROKER_IDS,
  exchange: ["NSE", "BSE"],
  bseGroup: BSE_CATEGORIES.map(([value]) => value),
  holdingType: ["short", "long", "mixed"],
  dpCategory: ["male", "female"],
};
const numeric = [
  "quantity",
  "shortQuantity",
  "longQuantity",
  "buyPrice",
  "sellPrice",
  "buyOrders",
  "sellOrders",
];

function pickInputs(values) {
  const selected = {};
  for (const [field, allowed] of Object.entries(choices)) {
    if (allowed.includes(values[field])) selected[field] = values[field];
  }
  for (const field of numeric) {
    const value = values[field];
    if (typeof value === "string" && value.length <= 32) {
      selected[field] = value;
    }
  }
  return selected;
}

export function readSavedInputs() {
  try {
    const raw = globalThis.localStorage.getItem(key);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      parsed.version !== 1 ||
      !parsed.values ||
      typeof parsed.values !== "object" ||
      Array.isArray(parsed.values)
    )
      return null;
    return pickInputs(parsed.values);
  } catch {
    return null;
  }
}

export function saveInputs(values) {
  try {
    globalThis.localStorage.setItem(
      key,
      JSON.stringify({ version: 1, values: pickInputs(values) }),
    );
    return true;
  } catch {
    return false;
  }
}

export function forgetInputs() {
  try {
    globalThis.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
