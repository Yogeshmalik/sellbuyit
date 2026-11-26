import { useLanguage } from "../locales/Language.jsx";
import { lazy, Suspense } from "react";
import { rupees, pct } from "../utils/formatters.js";
import { Tip } from "./FormField.jsx";
import ResultRows from "./ResultRows.jsx";

const TradeReview = lazy(() => import("./TradeReview.jsx"));
const TradeInsights = lazy(() => import("./TradeInsights.jsx"));

function Results({ data, kind }) {
  const { t } = useLanguage();
  if (!data)
    return (
      <aside className="empty">
        <span>{t("Calculation output")}</span>
        <p>{t("Enter the required trade details to generate an estimate.")}</p>
      </aside>
    );

  const calculation = data.calculation || data;
  const loss = Number(calculation.result.netProfit) < 0;
  const isSale = kind === "sale";
  const isTarget = kind === "target";
  return (
    <section className="results" aria-live="polite">
      {isSale ? (
        <>
          <div className="metric">
            <span>{t("Final net profit / loss")}</span>
            <strong className={loss ? "negative" : "positive"}>
              {rupees(calculation.result.netProfit)}
            </strong>
            <small>
              {pct(calculation.result.returnPercentage)}{" "}
              {t("effective net return")}
            </small>
          </div>
          <div className="summary">
            <span>{t("Estimated broker proceeds (before income tax)")}</span>
            <b>{rupees(calculation.result.brokerProceeds)}</b>
            <span>{t("Estimated income tax to reserve")}</span>
            <b>{rupees(calculation.tax.totalTax)}</b>
            <span>{t("Money left after tax reserve")}</span>
            <b>{rupees(calculation.result.afterTaxProceeds)}</b>
            <span>{t("Profit before tax")}</span>
            <b>{rupees(calculation.values.profitBeforeTax)}</b>
            <span>{t("Break-even selling price")}</span>
            <b>
              {calculation.result.breakEvenPrice == null
                ? t("Not found within supported range")
                : rupees(calculation.result.breakEvenPrice)}
            </b>
          </div>
        </>
      ) : (
        <>
          <div className="metric">
            <span>
              {isTarget
                ? t("Estimated target selling price")
                : t("Estimated upper buying price")}
            </span>
            <strong className="positive">{rupees(data.price)}</strong>
            <small>
              {isTarget
                ? t(
                    "A checked price per share that meets your net-profit target",
                  )
                : t(
                    "A checked buying price per share that meets your net-return target",
                  )}
            </small>
          </div>
          <div className="summary">
            <span>{t("Estimated net profit at this price")}</span>
            <b>{rupees(calculation.result.netProfit)}</b>
            <span>{t("Effective net return")}</span>
            <b>{pct(calculation.result.returnPercentage)}</b>
            <span>{t("Total charges")}</span>
            <b>{rupees(calculation.charges.total)}</b>
            <span>{t("Estimated tax")}</span>
            <b>{rupees(calculation.tax.totalTax)}</b>
          </div>
        </>
      )}

      {calculation.transaction.warnings?.map((warning) => (
        <p className="result-assumption" key={warning}>
          <small>{t(warning)}</small>
        </p>
      ))}
      <Suspense
        fallback={
          <div className="trade-insights-loading" aria-live="polite">
            {t("Preparing trade insights…")}
          </div>
        }
      >
        <TradeInsights calculation={calculation} kind={kind} />
      </Suspense>

      <Suspense fallback={null}>
        <TradeReview calculation={calculation} allowStatement={isSale} />
      </Suspense>

      <div
        className="result-table-scroll"
        tabIndex={0}
        role="region"
        aria-label={t("Calculation breakdown")}
      >
        <table>
          <caption>
            {t("Calculation breakdown")}{" "}
            <Tip>
              {t(
                "Charges use the separately configured purchase and sale assumptions and tax rules. Rates are shown for audit purposes; the final contract note can differ by paise-level rounding, order splitting and account-specific charges.",
              )}
            </Tip>
          </caption>
          <thead>
            <tr>
              <th>{t("Component")}</th>
              <th>{t("Rate")}</th>
              <th>{t("Base")}</th>
              <th>{t("Amount")}</th>
            </tr>
          </thead>
          <tbody>
            <ResultRows calculation={calculation} />
          </tbody>
        </table>
      </div>

      <details className="audit">
        <summary>{t("How this was calculated")}</summary>
        <p>
          {t(
            "Profit before tax equals gross profit less configured charges. The tax estimate then applies the selected short/long-term treatment, the available annual LTCG threshold, eligible user-entered adjustments and indicative surcharge. STT is not deducted from capital gains. Return uses total purchase cost including fees. Tax is not normally withheld from ordinary resident broker sale proceeds. This is not an annual income-tax return.",
          )}
        </p>
      </details>
      <details className="audit">
        <summary>{t("Sources, assumptions & verification dates")}</summary>
        <p>
          {t("Sale rules:")} {calculation.transaction.ruleSet}
          {t(". Purchase rules:")} {calculation.transaction.purchaseRuleSet}
          {t(". Revision:")} {calculation.transaction.ruleRevision}.
        </p>
        <p>{calculation.transaction.taxReference?.name}</p>
        {(data.solver || calculation.result.breakEvenSolver) && (
          <p>
            {t((data.solver || calculation.result.breakEvenSolver).note)}{" "}
            {t("Grid: ₹")}
            {(data.solver || calculation.result.breakEvenSolver).tickSize}.{" "}
            {!(data.solver || calculation.result.breakEvenSolver)
              .tickSizeConfirmed && t("Actual tick size not confirmed.")}
          </p>
        )}
        <ul>
          {calculation.transaction.sources?.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.name}
              </a>{" "}
              {t("- recorded review")} {source.lastVerified}
            </li>
          ))}
        </ul>
        <p>
          {t(
            "Independent estimates based on published rules; not government-certified, broker-certified or investment advice. Check your contract note and applicable tax law.",
          )}
        </p>
      </details>
    </section>
  );
}

export default Results;
