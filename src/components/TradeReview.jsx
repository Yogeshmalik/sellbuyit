import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../locales/Language.jsx";
import { rupees } from "../utils/formatters.js";
import { Field } from "./FormField.jsx";
import {
  comparePurchasingPower,
  moneyReview,
  reconcileRows,
  statementRows,
  toPaise,
  moneyText,
} from "../utils/tradeReview.js";
import CalendarReminder from "./CalendarReminder.jsx";
import "../styles/trade-review.css";

function Figures({ items }) {
  const { t } = useLanguage();
  return (
    <dl className="review-figures">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{t(label)}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
function StatementCheck({ calculation }) {
  const { t } = useLanguage();
  const [entries, setEntries] = useState({});
  const [reported, setReported] = useState(""),
    [basis, setBasis] = useState("gross");
  const expected = toPaise(
      basis === "gross"
        ? calculation.values.grossProfit
        : calculation.values.profitBeforeTax,
      true,
    ),
    actual = toPaise(reported, true);
  const rows = statementRows(calculation),
    check = reconcileRows(rows, entries);
  return (
    <details className="review-section">
      <summary>{t("Why doesn't my broker profit match?")}</summary>
      <p>
        {t(
          "Enter matching amounts from your contract note and funds statement. Compare the same trade, side, dates and orders. Include DP charges and GST from the ledger if billed separately; do not count them twice. Leave unavailable items blank, not zero.",
        )}
      </p>
      <p>
        {t(
          "A difference may come from FIFO, purchase costs, order splitting, daily rounding, tariff plans or charges outside this estimate. Broker P&L may exclude income tax. A difference alone is not evidence of overcharging.",
        )}
      </p>
      <div className="review-fields">
        <Field label={t("Broker’s reported profit / loss (₹)")}>
          <input
            type="text"
            inputMode="decimal"
            maxLength={17}
            value={reported}
            onChange={(e) => setReported(e.target.value)}
          />
        </Field>
        <Field label={t("Compare the same profit basis")}>
          <select value={basis} onChange={(e) => setBasis(e.target.value)}>
            <option value="gross">
              {t("Before trading charges and income tax")}
            </option>
            <option value="beforeTax">
              {t("After trading charges, before income tax")}
            </option>
          </select>
        </Field>
      </div>
      {reported.trim() &&
        (actual === null ? (
          <small role="alert">{t("Enter a valid signed rupee amount.")}</small>
        ) : (
          expected !== null && (
            <Figures
              items={[
                [
                  "Expected profit on selected basis",
                  rupees(moneyText(expected)),
                ],
                [
                  "Reported minus expected profit",
                  rupees(moneyText(actual - expected)),
                ],
              ]}
            />
          )
        ))}
      <div
        className="review-table"
        role="region"
        aria-label={t("Manual statement comparison")}
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              {[
                "Charge",
                "Expected estimate",
                "Actual charge (₹)",
                "Difference",
                "Status",
              ].map((x) => (
                <th key={x} scope="col">
                  {t(x)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {check.details.map((row) => (
              <tr key={row.id}>
                <th scope="row">{t(row.label)}</th>
                <td>{rupees(row.expected)}</td>
                <td>
                  <input
                    type="text"
                    inputMode="decimal"
                    maxLength={16}
                    aria-label={`${t("Actual charge (₹)")} - ${t(row.label)}`}
                    value={entries[row.id] ?? ""}
                    onChange={(e) =>
                      setEntries((prev) => ({
                        ...prev,
                        [row.id]: e.target.value,
                      }))
                    }
                    aria-invalid={row.status === "Invalid amount"}
                  />
                </td>
                <td>
                  {row.difference === null ? "-" : rupees(row.difference)}
                </td>
                <td>{t(row.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="status">
        {check.count} / {rows.length} {t("charge lines compared")}
        {check.invalid > 0
          ? ` · ${t("Correct invalid amounts")}: ${check.invalid}`
          : ""}
      </p>
      {check.count > 0 && (
        <>
          <Figures
            items={[
              ["Expected for entered lines", rupees(check.expected)],
              ["Actual for entered lines", rupees(check.actual)],
              ["Difference for entered lines", rupees(check.difference)],
            ]}
          />
          <Figures
            items={[
              ...(check.bySide.buy.count
                ? [
                    [
                      "Purchase charge difference",
                      rupees(check.bySide.buy.difference),
                    ],
                  ]
                : []),
              ...(check.bySide.sell.count
                ? [
                    [
                      "Sale charge difference",
                      rupees(check.bySide.sell.difference),
                    ],
                  ]
                : []),
            ]}
          />
          <small>
            {t(
              check.complete
                ? "All configured lines entered. Other fees may still be missing."
                : "Partial comparison only; blanks are excluded from both totals.",
            )}
          </small>
        </>
      )}
      <button
        type="button"
        className="secondary-action"
        onClick={() => {
          setEntries({});
          setReported("");
          setBasis("gross");
        }}
      >
        {t("Clear statement entries")}
      </button>
      <small>
        {t(
          "Entries stay in this open page only. They are not sent, saved or included in exports.",
        )}
      </small>
    </details>
  );
}
function PurchasingPower({ review }) {
  const { t } = useLanguage();
  const [months, setMonths] = useState(""),
    [inflation, setInflation] = useState(""),
    [benchmark, setBenchmark] = useState("");
  const result = comparePurchasingPower(
    review.acquisitionCost,
    review.after,
    months,
    inflation,
    benchmark,
  );
  return (
    <details className="review-section">
      <summary>{t("Inflation and alternative return")}</summary>
      <p>
        {t(
          "Optional illustration: assume your full purchase cost was invested at once for the same duration. Enter your own annual inflation and alternative net return assumptions. No prediction or additional tax calculation is made.",
        )}
      </p>
      <div className="review-fields">
        <Field label={t("Holding duration (months)")}>
          <input
            type="text"
            inputMode="numeric"
            maxLength={3}
            value={months}
            onChange={(e) => setMonths(e.target.value)}
            placeholder="12"
          />
        </Field>
        <Field label={t("Annual inflation %")}>
          <input
            type="text"
            inputMode="decimal"
            maxLength={6}
            value={inflation}
            onChange={(e) => setInflation(e.target.value)}
            placeholder="5"
          />
        </Field>
        <Field label={t("Alternative annual net return %")}>
          <input
            type="text"
            inputMode="decimal"
            maxLength={6}
            value={benchmark}
            onChange={(e) => setBenchmark(e.target.value)}
            placeholder="7"
          />
        </Field>
      </div>
      {result ? (
        <Figures
          items={[
            [
              "Sale proceeds in original purchasing power",
              rupees(result.realProceeds),
            ],
            ["Inflation-adjusted profit / loss", rupees(result.realProfit)],
            [
              "Hypothetical alternative ending value",
              rupees(result.alternative),
            ],
            [
              "Sale proceeds minus alternative value",
              rupees(result.difference),
            ],
          ]}
        />
      ) : (
        <small>
          {t(
            "Enter 1–360 whole months, inflation 0–30%, and alternative annual return −50% to 50%. Negative after-tax proceeds or very large outputs are not supported.",
          )}
        </small>
      )}
    </details>
  );
}
export default function TradeReview({
  calculation,
  eligibilityDates = [],
  allowStatement = true,
  allowBenchmark = true,
}) {
  const { t } = useLanguage();
  const review = moneyReview(calculation);
  if (!review || !review.reconciles) return null;
  const legend = [
    ["Selling charges", review.sellFees, "fees"],
    ["Estimated tax reserve", review.reserve, "tax"],
    ["After-tax proceeds", review.after, "remaining"],
  ];
  return (
    <section className="trade-review" aria-label={t("Money check")}>
      <div className="review-heading">
        <span className="eyebrow">{t("MONEY CHECK")}</span>
        <h3>{t("Where did my money go?")}</h3>
      </div>
      <p>
        {t(
          "Follow the money from your original purchase to the amount left after selling. The tax reserve is an estimate, not a broker deduction or payment.",
        )}
      </p>
      <Figures
        items={[
          ["Total acquisition cost", rupees(review.acquisitionCost)],
          ["Gross profit / loss before all costs", rupees(review.gross)],
          ["Purchase charges", rupees(review.buyFees)],
          ["Selling charges", rupees(review.sellFees)],
          ["Estimated tax reserve", rupees(review.reserve)],
          ["Net profit / loss", rupees(review.net)],
        ]}
      />
      <h4>
        {t("How your gross sale value is divided")} · {rupees(review.sale)}
      </h4>
      {review.flow && (
        <div className="review-bar" aria-hidden="true">
          {review.flow.map((width, i) => (
            <span
              key={legend[i][2]}
              className={`review-bar--${legend[i][2]}`}
              style={{ width: `${width}%` }}
            />
          ))}
        </div>
      )}
      <dl className="review-legend">
        {legend.map(([label, amount, category]) => (
          <div key={category}>
            <dt>
              <span
                className={`review-dot review-bar--${category}`}
                aria-hidden="true"
              />
              {t(label)}
            </dt>
            <dd>{rupees(amount)}</dd>
          </div>
        ))}
      </dl>
      {!review.flow && (
        <small>
          {t(
            "A proportional bar is unavailable because one or more amounts are negative or do not form a positive sale total.",
          )}
        </small>
      )}
      <details className="review-section">
        <summary>{t("The real cost of a trade")}</summary>
        <Figures
          items={[
            ["Total trading charges", rupees(review.fees)],
            [
              "Charges as % of acquisition cost",
              review.feesPercent === null ? "-" : `${review.feesPercent}%`,
            ],
            [
              "Charges as % of positive gross profit",
              review.feesShareOfGross === null
                ? "-"
                : `${review.feesShareOfGross}%`,
            ],
            ...(review.brokerage === null
              ? []
              : [
                  ["Brokerage", rupees(review.brokerage)],
                  ["All other trading charges", rupees(review.otherFees)],
                ]),
          ]}
        />
        <p>
          {t(
            review.brokerage === null
              ? "Actual purchase expenses were entered as a total, so the full brokerage split is not known."
              : "Even if brokerage is zero, exchange, statutory and demat charges can still reduce your return.",
          )}
        </p>
        <small>
          {t(
            "Costs outside the current estimate, such as bank fees or account maintenance, are not included.",
          )}
        </small>
      </details>
      <details className="review-section">
        <summary>{t("How much tax should I keep aside?")}</summary>
        <Figures
          items={[
            ["Estimated tax reserve", rupees(review.reserve)],
            ["Broker proceeds", rupees(review.proceeds)],
            ["After-tax proceeds", rupees(review.after)],
          ]}
        />
        <p>
          {t(
            "This reserve is based on the calculation you submitted. Your actual annual tax and payment dates depend on your circumstances. No tax has been paid or withheld by this tool.",
          )}
        </p>
        <Link to="/sources">{t("Sources & Rules")}</Link>
      </details>
      <details className="review-section">
        <summary>{t("When can I move the money to my bank?")}</summary>
        <ol>
          <li>
            {t(
              "Sale: the broker records the trade and applicable charges. Estimated proceeds before income tax:",
            )}{" "}
            <strong>{rupees(review.proceeds)}</strong>
          </li>
          <li>
            {t(
              "Settlement: normally T+1 trading day; eligible T+0 trades are an exception.",
            )}
          </li>
          <li>
            {t(
              "Withdrawal: check the broker’s withdrawable balance, holidays, cut-offs and outstanding obligations.",
            )}
          </li>
          <li>
            {t(
              "Bank credit: depends on your broker and bank. This tool cannot confirm a date or amount available for withdrawal.",
            )}
          </li>
        </ol>
        <Link to="/sources">{t("Sources & Rules")}</Link>
      </details>
      {allowStatement && <StatementCheck calculation={calculation} />}
      {allowBenchmark && <PurchasingPower review={review} />}
      <CalendarReminder eligibilityDates={eligibilityDates} />
    </section>
  );
}
