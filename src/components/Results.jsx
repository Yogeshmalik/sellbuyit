import { lazy, Suspense } from "react";
import { rupees, pct } from "../utils/formatters.js";
import { Tip } from "./FormField.jsx";
import ResultRows from "./ResultRows.jsx";

const TradeInsights = lazy(() => import("./TradeInsights.jsx"));

function Results({ data, kind }) {
  if (!data)
    return (
      <aside className="empty">
        <span>Calculation output</span>
        <p>Enter the required trade details to generate an estimate.</p>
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
            <span>Final net profit / loss</span>
            <strong className={loss ? "negative" : "positive"}>
              {rupees(calculation.result.netProfit)}
            </strong>
            <small>
              {pct(calculation.result.returnPercentage)} effective net return
            </small>
          </div>
          <div className="summary">
            <span>Estimated broker proceeds (before income tax)</span>
            <b>{rupees(calculation.result.brokerProceeds)}</b>
            <span>Estimated income tax to reserve</span>
            <b>{rupees(calculation.tax.totalTax)}</b>
            <span>Money left after tax reserve</span>
            <b>{rupees(calculation.result.afterTaxProceeds)}</b>
            <span>Profit before tax</span>
            <b>{rupees(calculation.values.profitBeforeTax)}</b>
            <span>Break-even selling price</span>
            <b>
              {calculation.result.breakEvenPrice == null
                ? "Not found within supported range"
                : rupees(calculation.result.breakEvenPrice)}
            </b>
          </div>
        </>
      ) : (
        <>
          <div className="metric">
            <span>
              {isTarget
                ? "Estimated target selling price"
                : "Estimated upper buying price"}
            </span>
            <strong className="positive">{rupees(data.price)}</strong>
            <small>
              {isTarget
                ? "A checked price per share that meets your net-profit target"
                : "A checked buying price per share that meets your net-return target"}
            </small>
          </div>
          <div className="summary">
            <span>Estimated net profit at this price</span>
            <b>{rupees(calculation.result.netProfit)}</b>
            <span>Effective net return</span>
            <b>{pct(calculation.result.returnPercentage)}</b>
            <span>Total charges</span>
            <b>{rupees(calculation.charges.total)}</b>
            <span>Estimated tax</span>
            <b>{rupees(calculation.tax.totalTax)}</b>
          </div>
        </>
      )}

      {calculation.transaction.warnings?.map((warning) => (
        <p className="result-assumption" key={warning}>
          <small>{warning}</small>
        </p>
      ))}
      <Suspense
        fallback={
          <div className="trade-insights-loading" aria-live="polite">
            Preparing trade insights…
          </div>
        }
      >
        <TradeInsights calculation={calculation} kind={kind} />
      </Suspense>

      <table>
        <caption>
          Calculation breakdown{" "}
          <Tip>
            Charges use the separately configured purchase and sale assumptions
            and tax rules. Rates are shown for audit purposes; the final
            contract note can differ by paise-level rounding, order splitting
            and account-specific charges.
          </Tip>
        </caption>
        <thead>
          <tr>
            <th>Component</th>
            <th>Rate</th>
            <th>Base</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <ResultRows calculation={calculation} />
        </tbody>
      </table>

      <details className="audit">
        <summary>How this was calculated</summary>
        <p>
          Profit before tax equals gross profit less configured charges. The tax
          estimate then applies the selected short/long-term treatment, the
          available annual LTCG threshold, eligible user-entered adjustments and
          indicative surcharge. STT is not deducted from capital gains. Return
          uses total purchase cost including fees. Tax is not normally withheld
          from ordinary resident broker sale proceeds. This is not an annual
          income-tax return.
        </p>
      </details>
      <details className="audit">
        <summary>Sources, assumptions & verification dates</summary>
        <p>
          Sale rules: {calculation.transaction.ruleSet}. Purchase rules:{" "}
          {calculation.transaction.purchaseRuleSet}. Revision:{" "}
          {calculation.transaction.ruleRevision}.
        </p>
        <p>{calculation.transaction.taxReference?.name}</p>
        {(data.solver || calculation.result.breakEvenSolver) && (
          <p>
            {(data.solver || calculation.result.breakEvenSolver).note} Grid: ₹
            {(data.solver || calculation.result.breakEvenSolver).tickSize}.{" "}
            {!(data.solver || calculation.result.breakEvenSolver)
              .tickSizeConfirmed && "Actual tick size not confirmed."}
          </p>
        )}
        <ul>
          {calculation.transaction.sources?.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.name}
              </a>{" "}
              — recorded review {source.lastVerified}
            </li>
          ))}
        </ul>
        <p>
          Independent estimates based on published rules; not
          government-certified, broker-certified or investment advice. Check
          your contract note and applicable tax law.
        </p>
      </details>
    </section>
  );
}

export default Results;
