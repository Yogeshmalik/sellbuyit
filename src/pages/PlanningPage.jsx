import ReportActions from "../reports/ReportActions.jsx";
import { displayValue } from "../reports/reportModel.js";
import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Field } from "../components/FormField.jsx";
import QuickCalculator from "../components/QuickCalculator.jsx";
import TradeReview from "../components/TradeReview.jsx";
import CalendarReminder from "../components/CalendarReminder.jsx";
import { useLanguage } from "../locales/Language.jsx";
import { allBrokers } from "../content/comparisonTariffs.js";
import { BSE_CATEGORIES } from "../utils/bseCategories.js";
import { initial } from "../utils/initialValues.js";
import { rupees, pct } from "../utils/formatters.js";
import { friendlyNetworkError } from "../utils/calculatorHelpers.js";
import "../styles/planning.css";

const modes = [
  ["fifo", "FIFO stock sale"],
  ["wait", "Sell Today or Wait"],
  ["prices", "What-if prices"],
  ["cash", "Required sale quantity"],
  ["recover", "Recover invested capital"],
  ["average", "Averaging calculator"],
  ["annual", "Annual capital gains estimate"],
  ["break-even", "Break-even and recovery"],
  ["repurchase", "Sell and repurchase"],
];
const emptyContext = () => ({
  ltcgUsed: "0",
  annualTaxableIncome: "",
  eligibleShortLoss: "",
  eligibleLongLoss: "",
  basicExemptionShort: "",
  basicExemptionLong: "",
});
const blankLot = (id) => ({
  id,
  acquisitionDate: "",
  creditDate: "",
  quantity: "",
  buyValue: "",
  buyCharges: "",
  deductibleBuyCharges: "",
  taxBasis: "",
});
const fresh = () => ({
  broker: "zerodha",
  exchange: "NSE",
  bseGroup: "",
  dpCategory: "male",
  transactionDate: initial.transactionDate,
  sellOrders: "1",
  tickSize: "",
  quantity: "",
  sellPrice: "",
  futureDate: "",
  futurePrice: "",
  prices: "",
  cashTarget: "",
  cashBasis: "afterTax",
  newPrice: "",
  newQuantity: "",
  newOrders: "1",
  newDate: "",
  shortGain: "",
  longGain: "",
});
const contexts = [
  ["ltcgUsed", "LTCG exemption already used"],
  ["annualTaxableIncome", "Other annual taxable income"],
  ["eligibleShortLoss", "Eligible short-term capital loss"],
  ["eligibleLongLoss", "Eligible long-term capital loss"],
  ["basicExemptionShort", "Unused basic exemption for short-term gains"],
  ["basicExemptionLong", "Unused basic exemption for long-term gains"],
];
const valueLabel = (value, format) =>
  value == null ? "-" : format ? format(value) : value;
function Figures({ items }) {
  const { t } = useLanguage();
  return (
    <dl className="planning-figures">
      {items.map(([label, value, format]) => (
        <div key={label}>
          <dt>{t(label)}</dt>
          <dd>{valueLabel(value, format)}</dd>
        </div>
      ))}
    </dl>
  );
}
function Sources({ items = [] }) {
  const { t } = useLanguage();
  return (
    <ul className="planning-sources">
      {items.map((item, i) => (
        <li key={`${item.url}-${i}`}>
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {item.name}
          </a>{" "}
          · {t("Last reviewed")}: {item.lastVerified}
        </li>
      ))}
    </ul>
  );
}
function TradeResult({ title, data }) {
  const { t } = useLanguage();
  const c = data.calculation;
  return (
    <section className="planning-outcome">
      <h3>{t(title)}</h3>
      <Figures
        items={[
          ["Total acquisition cost", c.values.acquisitionCost, rupees],
          ["Gross sale value", c.values.sellValue, rupees],
          ["Purchase charges", c.charges.buyTotal, rupees],
          ["Selling charges", c.charges.sellTotal, rupees],
          ["Broker proceeds", c.result.brokerProceeds, rupees],
          ["STCG", c.tax.stcg, rupees],
          ["LTCG", c.tax.ltcg, rupees],
          ["Estimated income tax", c.tax.totalTax, rupees],
          ["After-tax proceeds", c.result.afterTaxProceeds, rupees],
          ["Net profit / loss", c.result.netProfit, rupees],
          ["Return", c.result.returnPercentage, pct],
        ]}
      />
      <details>
        <summary>{t("FIFO allocation and remaining shares")}</summary>
        <div
          className="planning-table"
          role="region"
          aria-label={t("FIFO allocation and remaining shares")}
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                {[
                  "Lot",
                  "Acquisition date",
                  "Demat credit date",
                  "Shares sold",
                  "Shares remaining",
                  "Holding type",
                  "First long-term date",
                  "Days to long-term",
                  "Purchase value allocated",
                  "Tax basis allocated",
                  "Capital gain",
                ].map((k) => (
                  <th scope="col" key={k}>
                    {t(k)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.allocation.map((l) => (
                <tr key={l.index}>
                  <th scope="row">{l.index + 1}</th>
                  <td>{l.acquisitionDate}</td>
                  <td>{l.creditDate}</td>
                  <td>{l.sold}</td>
                  <td>{l.remaining}</td>
                  <td>
                    {t(l.holding === "long" ? "Long-term" : "Short-term")}
                  </td>
                  <td>{l.eligibleDate}</td>
                  <td>{l.daysToLongTerm}</td>
                  <td>{rupees(l.buyValue)}</td>
                  <td>{rupees(l.taxBasis)}</td>
                  <td>{l.capitalGain == null ? "-" : rupees(l.capitalGain)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
        <ul>
          {c.transaction.warnings.map((w) => (
            <li key={w}>{t(w)}</li>
          ))}
        </ul>
      <details>
        <summary>{t("View full breakdown")}</summary>
        <Figures
          items={[
            ...c.charges.items.map((i) => [i.name, i.amount, rupees]),
            ["STCG tax", c.tax.stcgTax, rupees],
            ["LTCG tax", c.tax.ltcgTax, rupees],
            ["LTCG exemption", c.tax.ltcgExemption, rupees],
            ["Surcharge", c.tax.surcharge, rupees],
            ["Cess", c.tax.cess, rupees],
          ]}
        />
        <Sources items={c.transaction.sources} />
      </details>
    </section>
  );
}
function Purchase({ data }) {
  const { t } = useLanguage();
  return (
    <section className="planning-outcome">
      <h3>{t("New purchase")}</h3>
      <Figures
        items={[
          ["Transaction date", data.date],
          ["Quantity", data.quantity],
          ["Purchase value", data.value, rupees],
          ["Purchase charges", data.fees, rupees],
          ["Total acquisition cost", data.total, rupees],
        ]}
      />
      <details>
        <summary>{t("Individual trading charges")}</summary>
        <Figures items={data.items.map((i) => [i.name, i.amount, rupees])} />
        <Sources
          items={data.items
            .map((i) => i.source)
            .filter(Boolean)
            .filter((x, i, a) => a.findIndex((s) => s.url === x.url) === i)}
        />
      </details>
    </section>
  );
}
function Candidate({ candidate, label, unit }) {
  const { t } = useLanguage();
  return (
    <section className="planning-outcome">
      <h3>{t(label)}</h3>
      {candidate ? (
        <>
          <Figures
            items={[
              [
                unit === "price"
                  ? "Verified candidate price"
                  : "Verified candidate quantity",
                unit === "price" ? candidate.price : candidate.candidate,
                unit === "price" ? rupees : undefined,
              ],
              ...(unit === "price"
                ? [["Tick size", candidate.tickSize, rupees]]
                : [["Shares remaining", candidate.remainingQuantity]]),
            ]}
          />
          <p>
            {t(
              "Candidate verified against the selected target, not a guaranteed global minimum. Confirm actual exchange tick size and order restrictions.",
            )}
          </p>
          <TradeResult title="Candidate breakdown" data={candidate.result} />
        </>
      ) : (
        <p role="status">
          {t(
            "No qualifying candidate found in the bounded search. This does not prove the target is impossible.",
          )}
        </p>
      )}
    </section>
  );
}
function Report({ report }) {
  const { t } = useLanguage();
  return (
    <section className="panel planning-panel" aria-labelledby="plan-result">
      <h2 id="plan-result">{t("Planning results")}</h2>
      {report.current && (
        <TradeResult
          title={report.mode === "wait" ? "Sell today" : "Stock sale"}
          data={report.current}
        />
      )}
      {report.current && (
        <TradeReview
          calculation={report.current.calculation}
          eligibilityDates={report.current.allocation
            .filter((l) => l.remaining > 0)
            .map((l) => l.eligibleDate)}
          allowStatement={report.mode === "fifo"}
          allowBenchmark={false}
        />
      )}
      {report.future && (
        <>
          <TradeResult title="Sell on future date" data={report.future} />
          <Figures
            items={[
              [
                "Profit difference from selling today",
                report.difference,
                rupees,
              ],
              [
                "Future profit at today's price",
                report.samePrice.calculation.result.netProfit,
                rupees,
              ],
            ]}
          />
          <p>
            {t(
              report.sameTaxYear
                ? "Both alternatives are in the same tax year."
                : "The alternatives are in different tax years.",
            )}
          </p>
          <Figures
            items={[
              [
                "Equivalent price change from today",
                report.equivalentChange,
                pct,
              ],
            ]}
          />
          <Candidate
            candidate={report.equivalent}
            label="Equivalent future selling price"
            unit="price"
          />
        </>
      )}
      {report.mode === "prices" && (
        <>
          <div
            className="planning-table"
            tabIndex={0}
            role="region"
            aria-label={t("What-if prices")}
          >
            <table>
              <thead>
                <tr>
                  {[
                    "Selling price",
                    "Gross sale value",
                    "Total trading charges",
                    "Estimated income tax",
                    "Broker proceeds",
                    "After-tax proceeds",
                    "Net profit / loss",
                    "Return",
                  ].map((k) => (
                    <th key={k} scope="col">
                      {t(k)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.rows.map((r, i) => {
                  const c = r.calculation;
                  return (
                    <tr key={i}>
                      <th scope="row">{rupees(r.price)}</th>
                      {[
                        c.values.sellValue,
                        c.charges.total,
                        c.tax.totalTax,
                        c.result.brokerProceeds,
                        c.result.afterTaxProceeds,
                        c.result.netProfit,
                      ].map((v, j) => (
                        <td key={j}>{rupees(v)}</td>
                      ))}
                      <td>{valueLabel(c.result.returnPercentage, pct)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {report.rows.map((r, i) => (
            <details key={i}>
              <summary>
                {t("View full breakdown")} · {rupees(r.price)}
              </summary>
              <TradeResult title="Stock sale" data={r} />
            </details>
          ))}
        </>
      )}
      {["cash", "recover"].includes(report.mode) && (
        <>
          <Figures
            items={[
              [
                report.cashBasis === "broker"
                  ? "Broker proceeds target"
                  : "After-tax cash target",
                report.target,
                rupees,
              ],
            ]}
          />
          <Candidate
            candidate={report.found}
            label="Required sale quantity"
            unit="quantity"
          />
        </>
      )}
      {report.mode === "break-even" && (
        <>
          <Figures
            items={[
              ["Price change to break-even", report.recoveryPercent, pct],
            ]}
          />
          <Candidate
            candidate={report.breakEven}
            label="Break-even selling price"
            unit="price"
          />
        </>
      )}
      {report.purchase && <Purchase data={report.purchase} />}
      {report.mode === "average" && (
        <Figures
          items={[
            ["Existing shares", report.existingQuantity],
            ["Existing cash cost", report.existingCost, rupees],
            ["Combined shares", report.combinedQuantity],
            ["Combined cash cost", report.combinedCost, rupees],
            ["Average cost per share", report.averageCost, (v) => `₹${v}`],
          ]}
        />
      )}
      {report.mode === "repurchase" && (
        <Figures
          items={[
            ["Cash remaining after repurchase", report.cashRemaining, rupees],
            [
              "Cash after repurchase and tax reserve",
              report.afterReserve,
              rupees,
            ],
            ["Shares after repurchase", report.sharesAfter],
          ]}
        />
      )}
      {report.mode === "annual" && (
        <>
          <p>
            {t("Tax year")}: {report.taxYear}–{report.taxYear + 1}
          </p>
          <Figures
            items={[
              ["Taxable STCG", report.tax.taxableStcg, rupees],
              ["Taxable LTCG", report.tax.taxableLtcg, rupees],
              ["LTCG exemption", report.tax.exemption, rupees],
              ["STCG tax", report.tax.stcgTax, rupees],
              ["LTCG tax", report.tax.ltcgTax, rupees],
              ["Surcharge", report.tax.surcharge, rupees],
              ["Cess", report.tax.cess, rupees],
              ["Estimated income tax", report.tax.totalTax, rupees],
            ]}
          />
          <Sources items={report.sources} />
        </>
      )}
      {!report.current && <CalendarReminder />}
      <details open>
        <summary>{t("Calculation assumptions")}</summary>
        <ul>
          {report.warnings.map((w) => (
            <li key={w}>{t(w)}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}
function TaxContext({
  context,
  onChange,
  annual = false,
  title = "Optional tax context",
}) {
  const { t } = useLanguage();
  return (
    <details className="planning-context">
      <summary>{t(title)}</summary>
      <p>
        {t(
          "Enter eligible unused amounts only. Do not count the same gains or losses twice. This is not a full tax return.",
        )}
      </p>
      <div className="form-grid planning-grid">
        {contexts
          .filter(([k]) => !annual || k !== "ltcgUsed")
          .map(([key, label]) => (
            <Field label={t(label)} key={key}>
              <input
                type="text"
                inputMode="decimal"
                maxLength={18}
                value={context[key]}
                onChange={(e) =>
                  onChange({ ...context, [key]: e.target.value })
                }
              />
            </Field>
          ))}
      </div>
    </details>
  );
}
export default function PlanningPage({ initialMode = "fifo" }) {
  const { t, language } = useLanguage();
  const [mode, setMode] = useState(initialMode),
    [draft, setDraft] = useState(fresh),
    [lots, setLots] = useState(() => [blankLot(1)]),
    [context, setContext] = useState(emptyContext),
    [futureContext, setFutureContext] = useState(emptyContext),
    [report, setReport] = useState(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const active = useRef(null),
    nextId = useRef(2);
  useEffect(() => () => active.current?.abort(), []);
  function invalidate() {
    active.current?.abort();
    active.current = null;
    setReport(null);
    setError("");
    setLoading(false);
  }
  const change = (key, value) => {
    invalidate();
    setDraft((d) => ({ ...d, [key]: value }));
  };
  const field = (key, type = "text", inputMode = "decimal") => ({
    type,
    value: draft[key],
    ...(type === "text" ? { inputMode, maxLength: 18 } : {}),
  });
  const lotChange = (id, key, value) => {
    invalidate();
    setLots((ls) => ls.map((l) => (l.id === id ? { ...l, [key]: value } : l)));
  };
  const lotField = (l, key, type = "text", inputMode = "decimal") => ({
    type,
    value: l[key],
    ...(type === "text" ? { inputMode, maxLength: 18 } : {}),
  });
  const setTax = (value, isFuture = false) => {
    invalidate();
    if (isFuture) setFutureContext(value);
    else setContext(value);
  };
  function reset() {
    invalidate();
    setDraft(fresh());
    setLots([blankLot(nextId.current++)]);
    setContext(emptyContext());
    setFutureContext(emptyContext());
  }
  async function submit(e) {
    e.preventDefault();
    invalidate();
    const request = new AbortController();
    active.current = request;
    setLoading(true);
    const payload = {
      mode,
      broker: draft.broker,
      exchange: draft.exchange,
      bseGroup:
        mode !== "annual" && draft.exchange === "BSE"
          ? draft.bseGroup
          : undefined,
      transactionDate: draft.transactionDate,
      dpCategory: draft.dpCategory,
      sellOrders:
        mode === "annual" || mode === "average" ? "1" : draft.sellOrders,
      tickSize: draft.tickSize || undefined,
      context:
        mode === "average"
          ? { ltcgUsed: "0" }
          : {
              ...context,
              ltcgUsed: mode === "annual" ? "0" : context.ltcgUsed || "0",
            },
      lots:
        mode === "annual"
          ? []
          : lots.map((l) => ({
              acquisitionDate: l.acquisitionDate,
              creditDate: l.creditDate || l.acquisitionDate,
              quantity: l.quantity,
              buyValue: l.buyValue,
              buyCharges: l.buyCharges,
              deductibleBuyCharges: l.deductibleBuyCharges,
              taxBasis: l.taxBasis || undefined,
            })),
      ...(!["annual", "average", "prices"].includes(mode)
        ? { sellPrice: draft.sellPrice }
        : {}),
      ...(!["annual", "average", "cash", "recover"].includes(mode)
        ? { quantity: draft.quantity }
        : {}),
      ...(mode === "wait"
        ? {
            futureDate: draft.futureDate,
            futurePrice: draft.futurePrice,
            futureContext: {
              ...futureContext,
              ltcgUsed: futureContext.ltcgUsed || "0",
            },
          }
        : {}),
      ...(mode === "prices"
        ? {
            prices: draft.prices
              .split(/[,\n]/)
              .map((x) => x.trim())
              .filter(Boolean),
          }
        : {}),
      ...(["cash", "recover"].includes(mode)
        ? {
            cashBasis: draft.cashBasis,
            ...(mode === "cash" ? { cashTarget: draft.cashTarget } : {}),
          }
        : {}),
      ...(["average", "repurchase"].includes(mode)
        ? {
            newPrice: draft.newPrice,
            newQuantity: draft.newQuantity,
            newOrders: draft.newOrders,
          }
        : {}),
      ...(mode === "repurchase" ? { newDate: draft.newDate } : {}),
      ...(mode === "annual"
        ? { shortGain: draft.shortGain, longGain: draft.longGain }
        : {}),
    };
    try {
      const response = await fetch("/api/calculations/planning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: request.signal,
      });
      const body = await response.json();
      if (!response.ok || !body.success)
        throw new Error(
          body.error?.message || "The calculation could not be completed.",
        );
      if (active.current === request) {
        setSubmitted(payload);
        setReport(body.data);
      }
    } catch (err) {
      if (active.current === request && err.name !== "AbortError")
        setError(friendlyNetworkError(err));
    } finally {
      if (active.current === request) {
        setLoading(false);
        active.current = null;
      }
    }
  }
  return (
    <main className="planning-page">
      <header className="page-title">
        <p>{t("TRADE PLANNING")}</p>
        <h1>{t("Trade Planning")}</h1>
        <p>
          {t(
            "Plan a sale using your actual remaining purchase lots, compare possible prices and understand what you may keep.",
          )}
        </p>
      </header>
      <section className="panel planning-panel">
        <form onSubmit={submit}>
          <Field label={t("Choose a planning tool")}>
            <select
              value={mode}
              onChange={(e) => {
                invalidate();
                setMode(e.target.value);
              }}
            >
              <optgroup label={t("Trade Planning")}>
                {modes.slice(0, 3).map(([id, label]) => (
                  <option key={id} value={id}>{t(label)}</option>
                ))}
              </optgroup>
              <optgroup label={t("Advanced tools")}>
                {modes.slice(3).map(([id, label]) => (
                  <option key={id} value={id}>{t(label)}</option>
                ))}
              </optgroup>
            </select>
          </Field>
          <div className="form-grid planning-grid">
            <Field
              label={t(
                mode === "annual" ? "Date within tax year" : "Transaction date",
              )}
            >
              <input
                required {...field("transactionDate", "date")}
                onChange={(e) => change("transactionDate", e.target.value)}
              />
            </Field>
            {mode !== "annual" && (
              <>
                <Field label={t("Broker")}>
                  <select
                    value={draft.broker}
                    onChange={(e) => change("broker", e.target.value)}
                  >
                    {allBrokers
                      .filter((b) => !b.referenceOnly)
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                  </select>
                </Field>
                <Field label={t("Exchange")}>
                  <select
                    value={draft.exchange}
                    onChange={(e) => change("exchange", e.target.value)}
                  >
                    <option>NSE</option>
                    <option>BSE</option>
                  </select>
                </Field>
                {draft.exchange === "BSE" && (
                  <Field label={t("BSE fee category")}>
                    <select
                      required
                      value={draft.bseGroup}
                      onChange={(e) => change("bseGroup", e.target.value)}
                    >
                      <option value="">{t("Choose BSE category")}</option>
                      {BSE_CATEGORIES.map(([id, label]) => (
                        <option key={id} value={id}>
                          {t(label)}
                        </option>
                      ))}
                    </select>
                  </Field>
                )}
                <Field label={t("DP tariff category")}>
                  <select
                    value={draft.dpCategory}
                    onChange={(e) => change("dpCategory", e.target.value)}
                  >
                    <option value="male">{t("Male")}</option>
                    <option value="female">{t("Female")}</option>
                  </select>
                </Field>
                {mode !== "average" && (
                  <>
                    {mode !== "prices" && (
                      <Field label={t("Selling price")}>
                        <input
                          required {...field("sellPrice")}
                          onChange={(e) => change("sellPrice", e.target.value)}
                        />
                      </Field>
                    )}
                    <Field label={t("Sell orders")}>
                      <input
                        required
                        {...field("sellOrders", "text", "numeric")}
                        onChange={(e) => change("sellOrders", e.target.value)}
                      />
                    </Field>
                    {!["cash", "recover"].includes(mode) && (
                      <Field label={t("Quantity to sell")}>
                        <input
                          required
                          {...field("quantity", "text", "numeric")}
                          onChange={(e) => change("quantity", e.target.value)}
                        />
                      </Field>
                    )}
                    {["wait", "break-even"].includes(mode) && (
                      <Field label={t("Tick size")}>
                        <select
                          value={draft.tickSize}
                          onChange={(e) => change("tickSize", e.target.value)}
                        >
                          <option value="">
                            {t("Unknown - assume ₹0.01")}
                          </option>
                          {["0.01", "0.05", "0.1", "0.5", "1", "5"].map((x) => (
                            <option key={x} value={x}>
                              ₹{x}
                            </option>
                          ))}
                        </select>
                      </Field>
                    )}
                  </>
                )}
              </>
            )}
            {mode === "annual" && (
              <>
                <Field label={t("Annual eligible short-term gains")}>
                  <input
                    required {...field("shortGain")}
                    onChange={(e) => change("shortGain", e.target.value)}
                  />
                </Field>
                <Field label={t("Annual eligible long-term gains")}>
                  <input
                    required {...field("longGain")}
                    onChange={(e) => change("longGain", e.target.value)}
                  />
                </Field>
              </>
            )}
          </div>
          {mode !== "annual" && (
            <>
              <h2>{t("Remaining purchase lots")}</h2>
              <p>
                {t(
                  "Use one security and one demat account. Enter remaining shares and total purchase amounts for those shares, not price per share. Enter actual expenses from your records, including zero only when correct.",
                )}
              </p>
              <p>
                {t(
                  "Older demat credits are sold first. For credits on the same date, enter rows in the original credit order. Do not combine demat accounts.",
                )}
              </p>
              {lots.map((l, i) => (
                <fieldset className="planning-lot" key={l.id}>
                  <legend>
                    {t("Lot")} {i + 1}
                  </legend>
                  <div className="form-grid planning-grid">
                    <Field label={t("Acquisition date")}>
                      <input
                        required
                        {...lotField(l, "acquisitionDate", "date")}
                        onChange={(e) => lotChange(l.id, "acquisitionDate", e.target.value)}
                      />
                    </Field>
                    <Field
                      label={t("Demat credit date")}
                      hint={t(
                        "If different from the acquisition date, enter the actual credit date.",
                      )}
                    >
                      <input
                        {...lotField(l, "creditDate", "date")}
                        onChange={(e) => lotChange(l.id, "creditDate", e.target.value)}
                      />
                    </Field>
                    <Field label={t("Shares remaining")}>
                      <input
                        required
                        {...lotField(l, "quantity", "text", "numeric")}
                        onChange={(e) => lotChange(l.id, "quantity", e.target.value)}
                      />
                    </Field>
                    <Field label={t("Remaining purchase value")}>
                      <input
                        required {...lotField(l, "buyValue")}
                        onChange={(e) => lotChange(l.id, "buyValue", e.target.value)}
                      />
                    </Field>
                    <Field label={t("Remaining purchase expenses")}>
                      <input
                        required {...lotField(l, "buyCharges")}
                        onChange={(e) => lotChange(l.id, "buyCharges", e.target.value)}
                      />
                    </Field>
                    <Field
                      label={t("Eligible deductible purchase expenses")}
                      hint={t("Exclude STT and other non-deductible costs.")}
                    >
                      <input
                        required
                        {...lotField(l, "deductibleBuyCharges")}
                        onChange={(e) => lotChange(l.id, "deductibleBuyCharges", e.target.value)}
                      />
                    </Field>
                    <Field
                      label={t("Adjusted tax basis (optional)")}
                      hint={t(
                        "Leave blank for ordinary purchases. For corporate actions or grandfathering, enter only independently verified adjusted amounts and dates. Exclude expenses entered above.",
                      )}
                    >
                      <input
                        {...lotField(l, "taxBasis")}
                        onChange={(e) => lotChange(l.id, "taxBasis", e.target.value)}
                      />
                    </Field>
                  </div>
                  {lots.length > 1 && (
                    <button
                      type="button"
                      className="secondary-action"
                      onClick={() => {
                        invalidate();
                        setLots((ls) => ls.filter((x) => x.id !== l.id));
                      }}
                    >
                      {t("Remove lot")}
                    </button>
                  )}
                </fieldset>
              ))}
              <button
                type="button"
                className="secondary-action"
                disabled={lots.length >= 30}
                onClick={() => {
                  invalidate();
                  const id = nextId.current++;
                  setLots((ls) => [...ls, blankLot(id)]);
                }}
              >
                {t("Add purchase lot")} ({lots.length}/30)
              </button>
            </>
          )}
          {mode !== "average" && (
            <TaxContext
              context={context}
              annual={mode === "annual"}
              onChange={setTax}
            />
          )}
          {mode === "wait" && (
            <>
              <h2>{t("Future sale scenario")}</h2>
              <p>
                {t(
                  "Enter a hypothetical future selling price. No future price is predicted. Tax rules may change. Enter the applicable tax context for that future year separately.",
                )}
              </p>
              <div className="form-grid planning-grid">
                <Field label={t("Future sale date")}>
                  <input
                    required {...field("futureDate", "date")}
                    onChange={(e) => change("futureDate", e.target.value)}
                  />
                </Field>
                <Field label={t("Future selling price")}>
                  <input
                    required {...field("futurePrice")}
                    onChange={(e) => change("futurePrice", e.target.value)}
                  />
                </Field>
              </div>
              <TaxContext
                title="Future tax context"
                context={futureContext}
                onChange={(v) => setTax(v, true)}
              />
            </>
          )}
          {mode === "prices" && (
            <Field label={t("Scenario prices (comma separated, up to 15)")}>
              <textarea
                required
                rows={3}
                inputMode="decimal"
                maxLength={280}
                value={draft.prices}
                onChange={(e) => change("prices", e.target.value)}
                placeholder="100, 105, 110"
              />
            </Field>
          )}
          {["cash", "recover"].includes(mode) && (
            <div className="form-grid planning-grid">
              <Field label={t("Cash basis")}>
                <select
                  value={draft.cashBasis}
                  onChange={(e) => change("cashBasis", e.target.value)}
                >
                  <option value="afterTax">{t("After-tax proceeds")}</option>
                  <option value="broker">{t("Broker proceeds")}</option>
                </select>
              </Field>
              {mode === "cash" && (
                <Field label={t("Desired cash amount")}>
                  <input
                    required {...field("cashTarget")}
                    onChange={(e) => change("cashTarget", e.target.value)}
                  />
                </Field>
              )}
            </div>
          )}
          {["average", "repurchase"].includes(mode) && (
            <>
              <h2>{t("New purchase")}</h2>
              <div className="form-grid planning-grid">
                {mode === "repurchase" && (
                  <Field label={t("New purchase date")}>
                    <input
                      required {...field("newDate", "date")}
                      onChange={(e) => change("newDate", e.target.value)}
                    />
                  </Field>
                )}
                {[
                  ["newPrice", "New purchase price", "decimal"],
                  ["newQuantity", "New purchase quantity", "numeric"],
                  ["newOrders", "Buy orders", "numeric"],
                ].map(([key, label, im]) => (
                  <Field key={key} label={t(label)}>
                    <input
                      required {...field(key, "text", im)}
                      onChange={(e) => change(key, e.target.value)}
                    />
                  </Field>
                ))}
              </div>
            </>
          )}
          <div className="planning-actions">
            <button type="submit" className="primary-action" disabled={loading}>
              {t(loading ? "Calculating…" : "Calculate")}
            </button>
            <button type="button" className="secondary-action" onClick={reset}>
              {t("Reset")}
            </button>
          </div>
        </form>
        {error && (
          <p role="alert" className="planning-error">
            {t(error)}
          </p>
        )}
        <p role="status">{loading ? t("Calculating…") : ""}</p>
      </section>
      {report && <Report report={report} />}{" "}
      {report && submitted && (
        <ReportActions
          key={`${mode}-${language}`}
          kind={report.mode}

          inputs={submitted}
          data={report}
          metrics={[
            ...(report.current?.calculation
              ? [
                  [
                    "Net profit / loss",
                    displayValue(
                      "netProfit",
                      report.current.calculation.result.netProfit,
                    ),
                  ],
                ]
              : []),
            ...(report.future?.calculation
              ? [
                  [
                    "Future net profit / loss",
                    displayValue(
                      "netProfit",
                      report.future.calculation.result.netProfit,
                    ),
                  ],
                ]
              : []),
            ...(report.equivalent?.price != null
              ? [
                  [
                    "Equivalent future selling price",
                    displayValue("price", report.equivalent.price),
                  ],
                ]
              : []),
            ...(report.found?.candidate != null
              ? [["Required sale quantity", String(report.found.candidate)]]
              : []),
            ...(report.tax?.totalTax != null
              ? [
                  [
                    "Estimated income tax",
                    displayValue("totalTax", report.tax.totalTax),
                  ],
                ]
              : []),
            ...(report.averageCost != null
              ? [
                  [
                    "Average cost per share",
                    displayValue("averageCost", report.averageCost),
                  ],
                ]
              : []),
          ]}
        />
      )}
      <p className="planning-notice">
        {t(
          "Independent estimates, not a broker recommendation. Income tax is a separate reserve, not normally withheld on a resident equity sale.",
        )}{" "}
        <Link to="/sources">{t("Sources & Rules")}</Link> ·{" "}
        <Link to="/how-it-works">{t("How It Works")}</Link>
      </p>
      <QuickCalculator />
    </main>
  );
}
