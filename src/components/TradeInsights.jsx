import { rupees, pct } from "../utils/formatters.js";

// Explain the amounts already calculated by the API; do not recalculate tax.
function TradeInsights({ calculation, kind }) {
  const { transaction, values, charges, tax, result } = calculation;
  const netProfit = Number(result.netProfit);
  const grossProfit = Number(values.grossProfit);
  const totalCharges = Number(charges.total);
  const totalTax = Number(tax.totalTax);
  const beforeTax = Number(values.profitBeforeTax);
  const buyPrice = Number(transaction.buyPrice);
  const sellPrice = Number(transaction.sellPrice);
  const breakEven =
    result.breakEvenPrice == null ? null : Number(result.breakEvenPrice);
  const outcome =
    netProfit > 0
      ? `a profit of ${rupees(netProfit)}`
      : netProfit < 0
        ? `a loss of ${rupees(Math.abs(netProfit))}`
        : "neither a profit nor a loss";

  const headline =
    kind === "target"
      ? `You would need to sell at about ${rupees(sellPrice)} per share.`
      : kind === "maximum"
        ? `You could pay up to ${rupees(buyPrice)} per share for your target return.`
        : netProfit > 0
          ? `You would make ${rupees(netProfit)} after charges and tax.`
          : netProfit < 0
            ? `You would lose ${rupees(Math.abs(netProfit))} after charges and tax.`
            : "You would roughly get back what you spent.";

  const details = [];
  if (kind === "target") {
    details.push(
      `You buy at ${rupees(buyPrice)} per share. To keep the profit you asked for, the selling price needs to cover your purchase cost, trading fees and estimated tax. That is why the suggested price is ${rupees(sellPrice)}.`,
    );
  } else if (kind === "maximum") {
    details.push(
      `If you expect to sell at ${rupees(sellPrice)} per share, paying more than ${rupees(buyPrice)} to buy each share could leave you with less profit than you wanted.`,
    );
  }

  details.push(
    `The shares alone cost ${rupees(values.buyValue)} (${transaction.quantity} shares). Selling them would bring in ${rupees(values.sellValue)} before any fees or tax.`,
  );
  details.push(
    grossProfit > 0
      ? `The difference is ${rupees(grossProfit)} in your favour. That looks like your profit, but it is not yet the money you get to keep.`
      : grossProfit < 0
        ? `You would receive ${rupees(Math.abs(grossProfit))} less than you paid for the shares, even before fees or tax.`
        : "The buying and selling amounts are the same. Even so, any trading fees can leave you with a loss.",
  );

  if (totalCharges > 0) {
    details.push(
      `Buying and selling the shares costs another ${rupees(totalCharges)} in trading fees. After those fees, ${beforeTax > 0 ? `${rupees(beforeTax)} of profit is left` : beforeTax < 0 ? `your loss is ${rupees(Math.abs(beforeTax))}` : "you are neither ahead nor behind"}, before tax.`,
    );
  }
  if (totalTax > 0) {
    details.push(
      `Your broker would normally credit about ${rupees(result.brokerProceeds)} after selling expenses, before income tax. Keep about ${rupees(totalTax)} aside for estimated income tax; it is not usually deducted by the broker when you sell. After setting it aside, about ${rupees(result.afterTaxProceeds)} remains.`,
    );
  } else {
    details.push(
      `The estimate shows no tax for this trade based on your entries. Your broker proceeds after selling fees are about ${rupees(result.brokerProceeds)}. Your actual yearly tax may be different.`,
    );
  }
  details.push(
    `Putting it all together: after the purchase cost, fees and estimated tax, you end up with ${outcome}.${netProfit !== 0 ? ` That is a ${pct(Math.abs(Number(result.returnPercentage)))} ${netProfit > 0 ? "gain" : "loss"} on the total purchase cost, including buying fees.` : ""}`,
  );

  if (kind === "sale" && breakEven !== null) {
    const gap = Math.round((sellPrice - breakEven) * 100) / 100;
    details.push(
      `To recover your purchase cost and estimated fees and tax, a checked break-even selling price is about ${rupees(breakEven)} per share.${gap > 0 ? ` Your selling price is ${rupees(gap)} above that.` : gap < 0 ? ` Your selling price is ${rupees(Math.abs(gap))} below that.` : " Your selling price matches that estimate."}`,
    );
  }

  return (
    <section className="trade-insights" aria-label="Trade insights">
      <div className="insights-heading">
        <div>
          <span className="eyebrow">TRADE INSIGHTS</span>
          <h3>{headline}</h3>
        </div>
        <span className="insights-mark" aria-hidden="true">
          ↗
        </span>
      </div>
      <p className="insights-intro">
        See where your money goes and what you would actually keep. These are
        estimates, not advice to buy or sell.
      </p>
      <details className="insights-details">
        <summary>Explain my result</summary>
        <ul>
          {details.map((detail, index) => (
            <li key={`${index}-${detail}`}>{detail}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}

export default TradeInsights;
