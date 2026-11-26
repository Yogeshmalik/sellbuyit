const indiaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const parts = Object.fromEntries(
  indiaDate.formatToParts(new Date()).map((part) => [part.type, part.value]),
);
const today = `${parts.year}-${parts.month}-${parts.day}`;
const initial = {
  broker: "zerodha",
  exchange: "NSE",
  bseGroup: "standard375",
  holdingType: "short",
  quantity: "97",
  shortQuantity: "40",
  longQuantity: "60",
  buyPrice: "281.80",
  sellPrice: "290",
  transactionDate: today,
  dpCategory: "male",
  buyOrders: "1",
  sellOrders: "1",
  ltcgUsed: "0",
  annualTaxableIncome: "",
  purchaseDate: "",
  actualBuyCharges: "",
  deductibleBuyCharges: "",
  eligibleShortLoss: "",
  eligibleLongLoss: "",
  basicExemptionShort: "",
  basicExemptionLong: "",
  tickSize: "",
};

export { initial };
