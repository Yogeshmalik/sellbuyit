// Public metadata only: these modules contain no secrets or server runtime code.
// Read the existing rule metadata instead of copying rates or verification dates.
import {
  MARKET_RULES,
  GST_SOURCE,
  TICK_SOURCE,
  taxReference,
} from "../../server/rules/marketRules.js";
import { supplemental } from "./comparisonTariffs.js";
import { BROKERS } from "../../server/brokers/brokerRules.js";
const market = MARKET_RULES[0];
export const sourceGroups = [
  {
    id: "levies",
    label: "Statutory levies",
    links: [{ ...market.source, effectiveFrom: market.effectiveFrom }],
  },
  {
    id: "exchange",
    label: "Exchange charges",
    links: [
      {
        name: "NSE - transaction fees and IPFT",
        url: market.exchanges.NSE.sourceUrl,
        lastVerified: market.exchanges.NSE.lastVerified ?? market.lastVerified,
        effectiveFrom: market.effectiveFrom,
      },
      {
        name: "BSE - equity master circular",
        url: market.exchanges.BSE.sourceUrl,
        lastVerified: market.exchanges.BSE.lastVerified,
        note: "BSE exceptions remain unresolved.",
      },
    ],
  },
  { id: "gst", label: "GST", links: [GST_SOURCE] },
  {
    id: "tax",
    label: "Capital gains and holding periods",
    links: [
      taxReference("2026-03-31"),
      { ...taxReference("2026-04-01"), effectiveFrom: "2026-04-01" },
      {
        name: "Income Tax Department - sale of shares and FIFO",
        url: "https://www.incometaxindia.gov.in/en/sale-of-shares",
        reviewed: "2026-12-02",
      },
      {
        name: "Income Tax Department - capital gains guidance (FIFO and corporate actions)",
        url: "https://www.incometaxindia.gov.in/w/capital-gain",
        reviewed: "2026-11-27",
      },
    ],
  },
  {
    id: "loss",
    label: "Capital losses",
    links: [
      {
        name: "Income Tax Department - loss set-off and carry-forward",
        url: "https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/set-offcarry-forward-losses",
        reviewed: "2026-11-27",
      },
    ],
  },
  {
    id: "advance",
    label: "Tax payment",
    links: [
      {
        name: "Income Tax Department - tax payments FAQ",
        url: "https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/tax-payments-faq",
        reviewed: "2026-11-27",
      },
    ],
  },
  { id: "tick", label: "Order price increments", links: [TICK_SOURCE] },
  {
    id: "brokers",
    label: "Broker tariffs",
    links: [
      ...Object.values(BROKERS).flatMap((broker) => [
        { ...broker.source, effectiveFrom: broker.effectiveFrom },
        ...(broker.dpSource ? [broker.dpSource] : []),
      ]),
      ...Object.values(supplemental).flatMap((entry) => entry.sources),
    ].filter(
      (link, index, all) => all.findIndex((x) => x.url === link.url) === index,
    ),
  },
  {
    id: "dp",
    label: "Demat charges",
    links: [
      {
        name: "Zerodha - DP charges and funds statement",
        url: "https://support.zerodha.com/category/account-opening/resident-individual/ri-charges/articles/what-do-dp-charges-mean",
        reviewed: "2026-11-27",
      },
    ],
  },
  {
    id: "settlement",
    label: "Settlement and withdrawals",
    links: [
      {
        name: "SEBI - optional T+0 alongside T+1",
        url: "https://www.sebi.gov.in/legal/circulars/dec-2024/enhancement-in-the-scope-of-optional-t-0-rolling-settlement-cycle-in-addition-to-the-existing-t-1-settlement-cycle-in-equity-cash-markets_89443.html",
        reviewed: "2026-11-27",
      },
      {
        name: "Zerodha - withdrawal timeline",
        url: "https://support.zerodha.com/category/funds/fund-withdrawal/withdrawal-timeline/articles/withdrawal-timeframe",
        reviewed: "2026-11-27",
      },
    ],
  },
];
export function sourcePath(id) {
  return id === "privacy"
    ? "/privacy"
    : id === "terms"
      ? "/terms"
      : `/sources#${id}`;
}
