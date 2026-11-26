// Explicit, device-local basic inputs only. No automatic recording or result storage.
import { cleanInputs } from "../reports/scenario.js";
const key = "sellbuyit.scenario-history.v1";
const kinds = ["sale", "target", "maximum"];
const limit = 5;
function sanitize(value) {
  const result = Object.fromEntries(kinds.map((kind) => [kind, []]));
  if (
    value?.version !== 1 ||
    !value.entries ||
    typeof value.entries !== "object"
  )
    return result;
  for (const kind of kinds) {
    if (!Array.isArray(value.entries[kind])) continue;
    for (const entry of value.entries[kind].slice(0, limit)) {
      try {
        if (
          typeof entry?.savedAt !== "string" ||
          !Number.isFinite(Date.parse(entry.savedAt))
        )
          continue;
        const inputs = cleanInputs(kind, entry.inputs, { publicOnly: true });
        if (Object.keys(inputs).length)
          result[kind].push({
            savedAt: new Date(entry.savedAt).toISOString(),
            inputs,
          });
      } catch {
        /* Untrusted or unsupported local data is ignored. */
      }
    }
  }
  return result;
}
function read() {
  const raw = globalThis.localStorage.getItem(key);
  if (!raw || raw.length > 24000) return sanitize(null);
  try {
    return sanitize(JSON.parse(raw));
  } catch {
    return sanitize(null);
  }
}
function write(entries) {
  if (kinds.every((kind) => entries[kind].length === 0))
    globalThis.localStorage.removeItem(key);
  else
    globalThis.localStorage.setItem(
      key,
      JSON.stringify({ version: 1, entries }),
    );
}
export function readHistory(kind) {
  try {
    return kinds.includes(kind) ? read()[kind] : [];
  } catch {
    return [];
  }
}
export function saveHistory(kind, values, now = new Date()) {
  if (!kinds.includes(kind)) return false;
  try {
    const inputs = cleanInputs(kind, values, { publicOnly: true });
    if (!Object.keys(inputs).length) return false;
    const entries = read();
    entries[kind] = [
      { savedAt: now.toISOString(), inputs },
      ...entries[kind],
    ].slice(0, limit);
    write(entries);
    return true;
  } catch {
    return false;
  }
}
export function clearHistory(kind) {
  try {
    if (kind === undefined) {
      globalThis.localStorage.removeItem(key);
      return true;
    }
    if (!kinds.includes(kind)) return false;
    const entries = read();
    entries[kind] = [];
    write(entries);
    return true;
  } catch {
    return false;
  }
}
