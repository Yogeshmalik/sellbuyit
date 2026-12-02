const source = (name, url) => ({ name, url, lastVerified: "2026-12-02" });

export const BROKERS = {
  zerodha: {
    id: "zerodha",
    name: "Zerodha",
    effectiveFrom: "2026-03-01",
    source: source("Zerodha charges", "https://zerodha.com/charges/"),
    brokerage: { kind: "free" },
    dp: {
      kind: "gendered",
      male: "13",
      female: "12.75",
      per: "isin-day",
    },
  },
  groww: {
    id: "groww",
    name: "Groww",
    effectiveFrom: "2026-03-01",
    source: source(
      "Groww pricing",
      "https://groww.in/help/stocks%2C-f%26o%2C-ipo-%26-mtf/discoverable/what-are-the-different-charges-mentioned-in-the-report",
    ),
    brokerage: {
      kind: "percentage-capped-minimum",
      rate: "0.001",
      cap: "20",
      minimum: "5",
      regulatoryCapRate: "0.025",
    },
    dp: {
      kind: "threshold-gendered",
      threshold: "100",
      male: "20",
      female: "19.75",
      belowMale: "3.5",
      belowFemale: "3.25",
      per: "sell-transaction",
    },
  },
  upstox: {
    id: "upstox",
    name: "Upstox",
    effectiveFrom: "2026-03-01",
    source: source(
      "Upstox brokerage charges",
      "https://upstox.com/brokerage-charges/",
    ),
    brokerage: { kind: "flat", amount: "20", regulatoryCapRate: "0.025" },
    dp: { kind: "flat", amount: "20", per: "scrip-day" },
  },
  angelone: {
    id: "angelone",
    name: "Angel One",
    effectiveFrom: "2025-11-17",
    source: source(
      "Angel One pricing",
      "https://www.angelone.in/exchange-transaction-charges",
    ),
    brokerage: {
      kind: "percentage-capped-minimum",
      rate: "0.001",
      cap: "20",
      minimum: "5",
      regulatoryCapRate: "0.025",
    },
    dp: { kind: "flat", amount: "20", per: "isin-transaction" },
  },
  fyers: {
    id: "fyers",
    name: "FYERS",
    // Coverage starts on the review date, not a claim of tariff commencement.
    effectiveFrom: "2026-11-27",
    revision: "stage4-2026-11-27",
    source: {
      name: "FYERS charges list",
      url: "https://fyers.in/charges-list",
      lastVerified: "2026-12-02",
    },
    brokerage: {
      kind: "percentage-capped-minimum",
      rate: "0.003",
      cap: "20",
      minimum: "0",
    },
    dp: { kind: "flat", amount: "12.50", per: "scrip-day" },
    dpSource: {
      name: "FYERS daily DP fee",
      url: "https://support.fyers.in/portal/en/kb/articles/how-are-dp-charges-levied-in-fyers",
      lastVerified: "2026-12-02",
    },
  },
};

export const BROKER_IDS = Object.keys(BROKERS);

export function brokerById(id, date) {
  const broker = Object.hasOwn(BROKERS, id) ? BROKERS[id] : undefined;
  if (!broker) throw new Error("The selected broker is not configured yet.");
  if (date && date < broker.effectiveFrom)
    throw new Error(
      "We don't have broker rules configured for that date. Enter actual purchase charges for an older purchase.",
    );
  return broker;
}
