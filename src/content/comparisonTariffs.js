// Supplemental published account/service tariffs. Not inputs to the trade engine.
// Missing evidence is represented as null, never zero. Source dates are scoped.
import { BROKERS } from "../../server/brokers/brokerRules.js";
import { MARKET_RULES } from "../../server/rules/marketRules.js";
const verified = "2026-11-27";
const link = (name, url) => ({ name, url, lastVerified: verified });
export const supplemental = {
  zerodha: {
    amc: "₹300 + GST / year (non-BSDA)",
    deposit: "UPI ₹0; payment gateway ₹9 + GST; NEFT/RTGS/IMPS ₹0 at broker",
    withdraw: "Instant ₹0 (eligibility applies); normal: check tariff",
    service: "Bank fees may apply to bank transfers.",
    sources: [
      link("Zerodha pricing", "https://zerodha.com/charges/"),
      link("Zerodha fund transfer", "https://zerodha.com/fund-transfer"),
      link(
        "Zerodha instant withdrawal",
        "https://zerodha.com/z-connect/business-updates/introducing-instant-withdrawals",
      ),
    ],
  },
  groww: {
    amc: "₹0",
    deposit: null,
    withdraw: null,
    service: "Withdrawal after settlement; confirm withdrawable balance.",
    sources: [
      link(
        "Groww AMC",
        "https://groww.in/help/stocks/sx-pricing/what-are-account-maintainance-charges",
      ),
      link(
        "Groww withdrawal availability",
        "https://groww.in/help/my-account/payments/why-am-i-unable-to-withdraw-the-amount-in--available-to-invest---94",
      ),
      link("Groww pricing", "https://groww.in/pricing"),
    ],
  },
  upstox: {
    amc: "₹300 + GST / year (non-BSDA); first year ₹0 for new customers",
    deposit: null,
    withdraw: "Instant ₹20 + GST (standard pricing); normal: check tariff",
    service: "Upstox Plus has different pricing; not modelled.",
    sources: [link("Upstox charges", "https://upstox.com/brokerage-charges/")],
  },
  angelone: {
    amc: "First year ₹0; then ₹60 + GST per traded quarter (non-BSDA)",
    deposit: null,
    withdraw: null,
    service: "Check BSDA eligibility and actual account plan.",
    sources: [
      link(
        "Angel One AMC",
        "https://www.angelone.in/support/charges-and-cashbacks/account-maintenance-charges",
      ),
      link(
        "Angel One withdrawals",
        "https://www.angelone.in/support/add-and-withdraw-funds/withdraw-funds",
      ),
    ],
  },
  fyers: {
    amc: "₹0",
    deposit: "Payment gateway ₹0",
    withdraw: "₹0 platform fee",
    service: "Off-market debit ₹12.50 + GST per scrip; verify conditions.",
    sources: [
      link("FYERS charges", "https://fyers.in/charges-list"),
      link(
        "FYERS withdrawals",
        "https://support.fyers.in/portal/en/kb/articles/are-there-any-charges-for-withdrawing-funds-from-fyers",
      ),
    ],
  },
  dhan: {
    amc: "₹0 (individual/HUF)",
    deposit: "₹0 broker fund transfer fee",
    withdraw: "₹0 broker fund transfer fee; confirm method",
    service:
      "DP instruction aggregation and stamp-duty rounding require separate modelling.",
    sources: [
      link("Dhan pricing", "https://blog.dhan.co/pricing/"),
      link(
        "Dhan pricing summary",
        "https://dhan.co/support/account-related/account-closure/considering-closing-your-dhan-account-here-s-why-many-traders-and-investors-choose-to-stay/",
      ),
    ],
  },
  "5paisa": {
    amc: null,
    deposit: null,
    withdraw: null,
    service: "Multiple pricing plans; confirm the applicable signed tariff.",
    sources: [
      link("5paisa pricing", "https://www.5paisa.com/brokerage-charges"),
      link(
        "5paisa tariff sheet",
        "https://eaccount.5paisa.com/tariff_of_charges_5paisa.html",
      ),
    ],
  },
};
export const referenceBrokers = [
  {
    id: "dhan",
    name: "Dhan",
    brokerageLabel: "₹0 delivery brokerage",
    dpLabel: "₹12.50 + GST per instruction / ISIN",
    referenceOnly: true,
  },
  {
    id: "5paisa",
    name: "5paisa",
    brokerageLabel: "₹20 / order advertised; plan-dependent",
    dpLabel: "Check signed plan tariff",
    referenceOnly: true,
  },
];
export const allBrokers = [...Object.values(BROKERS), ...referenceBrokers];
export const comparisonMarket = MARKET_RULES.at(-1);
