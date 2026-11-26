import { rupees, pct } from "../utils/formatters.js";
import { useLanguage } from "../locales/Language.jsx";

// Display the API's amounts; no tax or profit recalculation.
function TradeInsights({ calculation, kind }) {
  const { t } = useLanguage();
  const { transaction, values, charges, tax, result } = calculation;
  const net = Number(result.netProfit);
  const headline =
    kind === "target"
      ? t("Estimated selling price")
      : kind === "maximum"
        ? t("Estimated maximum buying price")
        : net < 0
          ? t("You would make a loss")
          : net > 0
            ? t("You would make a profit")
            : t("You would roughly break even");
  const details = [
    [t("What you paid for the shares"), rupees(values.buyValue)],
    [t("What the shares would sell for"), rupees(values.sellValue)],
    [t("Buying and selling fees reduce your profit"), rupees(charges.total)],
    [
      t("What the broker would pay before income tax"),
      rupees(result.brokerProceeds),
    ],
    [
      t(
        "Keep this estimated amount aside for income tax; it is usually not taken by the broker on an ordinary resident sale.",
      ),
      rupees(tax.totalTax),
    ],
    [
      t("Money left after the estimated tax reserve"),
      rupees(result.afterTaxProceeds),
    ],
    [
      t(
        "After recovering your full purchase cost including fees, this is your estimated profit or loss.",
      ),
      rupees(result.netProfit),
    ],
  ];
  return (
    <section className="trade-insights" aria-label={t("Trade insights")}>
      <div className="insights-heading">
        <div>
          <span className="eyebrow">{t("TRADE INSIGHTS")}</span>
          <h3>
            {headline}:{" "}
            <span
              className={net < 0 && kind === "sale" ? "negative" : "positive"}
            >
              {rupees(
                kind === "target"
                  ? transaction.sellPrice
                  : kind === "maximum"
                    ? transaction.buyPrice
                    : result.netProfit,
              )}
            </span>
          </h3>
        </div>
        <span className="insights-mark" aria-hidden="true">
          ↗
        </span>
      </div>
      <p className="insights-intro">
        {t(
          "Your broker's profit and the money you keep can be different. These are estimates, not advice to buy or sell.",
        )}
      </p>
      <details className="insights-details">
        <summary>{t("Explain my result")}</summary>
        {kind !== "sale" && (
          <p>
            {t(
              "This price was checked against your target after estimated fees and tax. It is not a market prediction or a guaranteed best price.",
            )}
          </p>
        )}
        <ol className="money-steps">
          {details.map(([label, amount]) => (
            <li key={label}>
              <span>{label}</span>
              <strong>{amount}</strong>
            </li>
          ))}
        </ol>
        <p>
          {t("Net return on your full purchase cost")}:{" "}
          <strong>{pct(result.returnPercentage)}</strong>
        </p>
        {kind === "sale" && result.breakEvenPrice != null && (
          <p>
            {t(
              "Estimated price per share to recover your costs without a loss",
            )}
            : <strong>{rupees(result.breakEvenPrice)}</strong>
          </p>
        )}
        <p>
          {t(
            "Your actual annual income tax may be different. Check your broker statement and tax rules.",
          )}
        </p>
      </details>
    </section>
  );
}
export default TradeInsights;
