import ReportActions from "../reports/ReportActions.jsx";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../locales/Language.jsx";
import { Field } from "../components/FormField.jsx";
import QuickCalculator from "../components/QuickCalculator.jsx";
import { initial } from "../utils/initialValues.js";
import { BSE_CATEGORIES } from "../utils/bseCategories.js";
import { rupees, pct } from "../utils/formatters.js";
import { friendlyNetworkError } from "../utils/calculatorHelpers.js";
import {
  allBrokers,
  supplemental,
  comparisonMarket as market,
} from "../content/comparisonTariffs.js";
import "../styles/comparison.css";

// Display only: all monetary arithmetic comes from the API. Preserve tiny IPFT rates.
const rate = (value) =>
  `${(Number(value) * 100).toFixed(9).replace(/\.?0+$/, "")}%`;
const fresh = () => ({
  buyPrice: "",
  sellPrice: "",
  quantity: "",
  shortQuantity: "",
  longQuantity: "",
  transactionDate: initial.transactionDate,
  holdingType: "short",
  dpCategory: "male",
  buyOrders: "1",
  sellOrders: "1",
  ltcgUsed: "0",
  annualTaxableIncome: "",
  eligibleShortLoss: "",
  eligibleLongLoss: "",
  basicExemptionShort: "",
  basicExemptionLong: "",
  bseCategory: "",
  tradesPerYear: "12",
});
const nameFor = (id) => allBrokers.find((b) => b.id === id)?.name ?? id;
const sortValue = (row, sort) =>
  sort === "annual"
    ? row.annualTradingCharges
    : sort === "profit"
      ? row.calculation?.result.netProfit
      : row.calculation?.charges.total;
const brokerageLabel = (b, t) =>
  b.referenceOnly
    ? t(b.brokerageLabel)
    : b.brokerage.kind === "free"
      ? "₹0"
      : b.brokerage.kind === "flat"
        ? `₹${b.brokerage.amount} (${t("subject to cap")})`
        : `${rate(b.brokerage.rate)} · ${t("maximum")} ₹${b.brokerage.cap}${Number(b.brokerage.minimum) > 0 ? ` · ${t("minimum")} ₹${b.brokerage.minimum} (${t("subject to cap")})` : ""}`;
const dpLabel = (b, t) =>
  b.referenceOnly
    ? t(b.dpLabel)
    : b.dp.kind === "flat"
      ? `₹${b.dp.amount} · ${t(b.dp.per)}`
      : `₹${b.dp.male} / ₹${b.dp.female} · ${t(b.dp.per)}${b.dp.kind === "threshold-gendered" ? ` · ${t("Below")} ₹${b.dp.threshold}: ₹${b.dp.belowMale} / ₹${b.dp.belowFemale}` : ""}`;
function Sources({ items }) {
  const { t } = useLanguage();
  return (
    <ul className="comparison-sources">
      {items.map((s) => (
        <li key={s.url}>
          <a href={s.url} target="_blank" rel="noopener noreferrer">
            {s.name}
          </a>{" "}
          <small>
            ({t("Last reviewed")}: {s.lastVerified})
          </small>
        </li>
      ))}
    </ul>
  );
}
function Details({ row }) {
  const { t } = useLanguage();
  const c = row.calculation;
  return (
    <details className="comparison-details">
      <summary>{t("View full breakdown")}</summary>
      <dl>
        {[
          ["Total acquisition cost", c.values.acquisitionCost],
          ["Gross sale value", c.values.sellValue],
          ["Gross profit", c.values.grossProfit],
          ["Purchase charges", c.charges.buyTotal],
          ["Selling charges", c.charges.sellTotal],
          ["Broker proceeds", c.result.brokerProceeds],
          ["STCG tax", c.tax.stcgTax],
          ["LTCG tax", c.tax.ltcgTax],
          ["Surcharge", c.tax.surcharge],
          ["Cess", c.tax.cess],
          ["Estimated income tax", c.tax.totalTax],
          ["After-tax proceeds", c.result.afterTaxProceeds],
          ["Net profit / loss", c.result.netProfit],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{t(k)}</dt>
            <dd>{rupees(v)}</dd>
          </div>
        ))}
      </dl>
      <h4>{t("Individual trading charges")}</h4>
      <dl>
        {c.charges.items.map((item, i) => (
          <div key={`${item.name}-${i}`}>
            <dt>
              {t(item.name)} <small>{item.effectiveFrom || ""}</small>
            </dt>
            <dd>{rupees(item.amount)}</dd>
          </div>
        ))}
      </dl>
      <p>{t("Calculation assumptions")}</p>
      <ul>
        {c.transaction.warnings.map((w) => (
          <li key={w}>{t(w)}</li>
        ))}
      </ul>
      <Sources items={c.transaction.sources} />
    </details>
  );
}
export default function ComparisonPage() {
  const { t, language } = useLanguage();
  const [view, setView] = useState("trade"),
    [draft, setDraft] = useState(fresh),
    [report, setReport] = useState(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false);
  const [broker, setBroker] = useState("all"),
    [exchange, setExchange] = useState("all"),
    [query, setQuery] = useState(""),
    [sort, setSort] = useState("broker"),
    [coverage, setCoverage] = useState("all");
  const [submitted, setSubmitted] = useState(null);
  const pending = useRef(null);
  useEffect(
    () => () => {
      pending.current?.abort();
      pending.current = null;
    },
    [],
  );
  const invalidate = () => {
    pending.current?.abort();
    pending.current = null;
    setLoading(false);
    setReport(null);
    setError("");
  };
  const update = (key, value) => {
    invalidate();
    setDraft((current) => ({ ...current, [key]: value }));
  };
  const field = (key, type = "text", inputMode = "decimal") => ({
    ...(type === "select" ? {} : { type }),
    value: draft[key],
    ...(type === "text" ? { inputMode, maxLength: 18 } : {}),
  });
  const submit = async (e) => {
    e.preventDefault();
    invalidate();
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    const { bseCategory, tradesPerYear, ...values } = draft;
    const trade = {
      ...values,
      ltcgUsed: values.ltcgUsed || "0",
      broker: "zerodha",
      exchange: "NSE",
      quantity: values.holdingType === "mixed" ? undefined : values.quantity,
      shortQuantity:
        values.holdingType === "mixed" ? values.shortQuantity : undefined,
      longQuantity:
        values.holdingType === "mixed" ? values.longQuantity : undefined,
    };
    const payload = {
      trade,
      bseCategory: bseCategory || undefined,
      tradesPerYear,
    };
    try {
      const res = await fetch("/api/calculations/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const body = await res.json();
      if (pending.current !== controller) return;
      if (!res.ok || !body.success) {
        setError(body.error?.message || "Could not compare this trade.");
        return;
      }
      setSubmitted(payload);
      setReport(body.data);
    } catch (err) {
      if (pending.current === controller && !controller.signal.aborted)
        setError(
          err?.name === "SyntaxError"
            ? "Could not compare this trade."
            : friendlyNetworkError(err),
        );
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setLoading(false);
      }
    }
  };
  const match = (r) =>
    (broker === "all" || r.broker === broker) &&
    (exchange === "all" || r.exchange === exchange) &&
    `${nameFor(r.broker)} ${r.exchange}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
  const prices = allBrokers
    .flatMap((b) =>
      ["NSE", "BSE"].map((ex) => ({
        id: `${b.id}-${ex}`,
        broker: b.id,
        exchange: ex,
        b,
      })),
    )
    .filter(
      (r) =>
        match(r) &&
        (coverage === "all" ||
          (coverage === "reference") === !!r.b.referenceOnly),
    )
    .sort((a, b) =>
      sort === "exchange"
        ? a.exchange.localeCompare(b.exchange) ||
          nameFor(a.broker).localeCompare(nameFor(b.broker))
        : nameFor(a.broker).localeCompare(nameFor(b.broker)) ||
          a.exchange.localeCompare(b.exchange),
    );
  const rows = (report?.rows || []).filter(match).sort((a, b) => {
    if (sort === "broker")
      return (
        nameFor(a.broker).localeCompare(nameFor(b.broker)) ||
        a.exchange.localeCompare(b.exchange)
      );
    if (a.unavailable || b.unavailable)
      return Number(!!a.unavailable) - Number(!!b.unavailable);
    return sort === "profit"
      ? Number(sortValue(b, sort)) - Number(sortValue(a, sort))
      : Number(sortValue(a, sort)) - Number(sortValue(b, sort));
  });
  const resetFilters = () => {
    setBroker("all");
    setExchange("all");
    setQuery("");
    setSort("broker");
    setCoverage("all");
  };
  return (
    <main className="comparison-page">
      <div className="page-title">
        <p>SELLBUYIT</p>
        <h1>{t("Compare brokers and exchanges")}</h1>
        <p>
          {t(
            "Enter one hypothetical trade and see how its costs differ. Or check published account tariffs without entering trade details.",
          )}
        </p>
      </div>
      <div
        className="comparison-tabs"
        role="group"
        aria-label={t("Comparison view")}
      >
        <button
          type="button"
          className="secondary-action"
          aria-pressed={view === "trade"}
          onClick={() => {
            setView("trade");
            resetFilters();
          }}
        >
          {t("Compare my trade")}
        </button>
        <button
          type="button"
          className="secondary-action"
          aria-pressed={view === "tariffs"}
          onClick={() => {
            setView("tariffs");
            resetFilters();
          }}
        >
          {t("Compare pricing")}
        </button>
      </div>
      {view === "trade" && (
        <section className="panel comparison-panel">
          <h2>{t("Trade details")}</h2>
          <p>
            {t(
              "These are independent alternatives for one security on one sell day. Estimated purchase fees use the selected sale-date tariff. No historical trade reconstruction or FIFO.",
            )}
          </p>
          <form onSubmit={submit}>
            <div className="form-grid comparison-grid">
              <Field label={t("Average buy price")}>
                <input
                  required {...field("buyPrice")}
                  onChange={(e) => update("buyPrice", e.target.value)}
                />
              </Field>
              <Field label={t("Selling price")}>
                <input
                  required {...field("sellPrice")}
                  onChange={(e) => update("sellPrice", e.target.value)}
                />
              </Field>
              <Field label={t("Holding type")}>
                <select
                  {...field("holdingType", "select")}
                  onChange={(e) => update("holdingType", e.target.value)}
                >
                  <option value="short">{t("Short Term")}</option>
                  <option value="long">{t("Long Term")}</option>
                  <option value="mixed">{t("Short + Long Term")}</option>
                </select>
              </Field>
              {draft.holdingType === "mixed" ? (
                <>
                  <Field label={t("Short-term shares")}>
                    <input
                      required
                      {...field("shortQuantity", "text", "numeric")}
                      onChange={(e) => update("shortQuantity", e.target.value)}
                    />
                  </Field>
                  <Field label={t("Long-term shares")}>
                    <input
                      required
                      {...field("longQuantity", "text", "numeric")}
                      onChange={(e) => update("longQuantity", e.target.value)}
                    />
                  </Field>
                </>
              ) : (
                <Field label={t("Number of shares")}>
                  <input
                    required {...field("quantity", "text", "numeric")}
                    onChange={(e) => update("quantity", e.target.value)}
                  />
                </Field>
              )}
              <Field label={t("Sale / expected sale date")}>
                <input
                  required {...field("transactionDate", "date")}
                  onChange={(e) => update("transactionDate", e.target.value)}
                />
              </Field>
              <Field label={t("DP tariff category")}>
                <select
                  {...field("dpCategory", "select")}
                  onChange={(e) => update("dpCategory", e.target.value)}
                >
                  <option value="male">{t("Male")}</option>
                  <option value="female">{t("Female")}</option>
                </select>
              </Field>
              <Field
                label={t("BSE fee category")}
                hint={t(
                  "Leave unselected for NSE only. Confirm that your security is eligible to trade on both exchanges at the assumed price.",
                )}
              >
                <select
                  {...field("bseCategory", "select")}
                  onChange={(e) => update("bseCategory", e.target.value)}
                >
                  <option value="">
                    {t("NSE only - no BSE category selected")}
                  </option>
                  {BSE_CATEGORIES.map(([id, label]) => (
                    <option key={id} value={id}>
                      {t(label)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("Buy orders")}>
                <input
                  required {...field("buyOrders", "text", "numeric")}
                  onChange={(e) => update("buyOrders", e.target.value)}
                />
              </Field>
              <Field label={t("Sell orders")}>
                <input
                  required {...field("sellOrders", "text", "numeric")}
                  onChange={(e) => update("sellOrders", e.target.value)}
                />
              </Field>
              <Field
                label={t("Independent round trips per year")}
                hint={t(
                  "For trading-cost estimates only, up to 3650. Each trade is assumed to have the same costs and no shared demat fee across trades.",
                )}
              >
                <input
                  required
                  {...field("tradesPerYear", "text", "numeric")}
                  onChange={(e) => update("tradesPerYear", e.target.value)}
                />
              </Field>
              <Field label={t("LTCG exemption already used")}>
                <input
                  {...field("ltcgUsed")}
                  onChange={(e) => update("ltcgUsed", e.target.value)}
                />
              </Field>
              <Field
                label={t("Annual taxable income before this sale (optional)")}
              >
                <input
                  {...field("annualTaxableIncome")}
                  onChange={(e) => update("annualTaxableIncome", e.target.value)}
                />
              </Field>
            </div>
            <details className="comparison-tax-context">
              <summary>{t("Optional tax context")}</summary>
              <div className="form-grid comparison-grid">
                {[
                  ["Eligible short-term capital loss", "eligibleShortLoss"],
                  ["Eligible long-term capital loss", "eligibleLongLoss"],
                  [
                    "Unused basic exemption for short-term gains",
                    "basicExemptionShort",
                  ],
                  [
                    "Unused basic exemption for long-term gains",
                    "basicExemptionLong",
                  ],
                ].map(([label, key]) => (
                  <Field key={key} label={t(label)}>
                    <input
                      {...field(key)}
                      onChange={(e) => update(key, e.target.value)}
                    />
                  </Field>
                ))}
              </div>
              <p>
                {t(
                  "Enter only eligible unused amounts. These alternatives are not a full annual tax return.",
                )}
              </p>
            </details>
            <p>
              {t(
                "Orders are assumed equal in value. Annual estimates exclude income tax, AMC, subscriptions, deposits and withdrawals. Do not multiply the single-trade tax estimate by trading frequency.",
              )}
            </p>
            <div className="comparison-tabs">
              <button
                type="submit"
                className="primary-action"
                disabled={loading}
              >
                {t(loading ? "Comparing…" : "Compare trade")}
              </button>
              <button
                type="button"
                className="secondary-action"
                onClick={() => {
                  invalidate();
                  setDraft(fresh());
                  resetFilters();
                }}
              >
                {t("Reset")}
              </button>
            </div>
          </form>
          {error && (
            <p role="alert" className="comparison-error">
              {t(error)}
            </p>
          )}
          <div role="status">{loading ? t("Comparing…") : ""}</div>
        </section>
      )}
      {(view === "tariffs" || report) && (
        <section className="panel comparison-panel">
          <h2 id="comparison-heading">
            {t(
              view === "trade"
                ? "Trade comparison results"
                : "Published pricing reference",
            )}
          </h2>
          <p>
            {t(
              "All supported combinations are shown by default. Scroll the table sideways to see every column.",
            )}
          </p>
          <div className="comparison-grid form-grid">
            <Field label={t("Broker")}>
              <select
                value={broker}
                onChange={(e) => setBroker(e.target.value)}
              >
                <option value="all">{t("All brokers")}</option>
                {allBrokers
                  .filter((b) => view === "tariffs" || !b.referenceOnly)
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label={t("Exchange")}>
              <select
                value={exchange}
                onChange={(e) => setExchange(e.target.value)}
              >
                <option value="all">{t("All exchanges")}</option>
                <option>NSE</option>
                <option>BSE</option>
              </select>
            </Field>
            <Field label={t("Search")}>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </Field>
            {view === "tariffs" && (
              <Field label={t("Coverage")}>
                <select
                  value={coverage}
                  onChange={(e) => setCoverage(e.target.value)}
                >
                  <option value="all">{t("All plans")}</option>
                  <option value="calculated">
                    {t("Calculated standard plan")}
                  </option>
                  <option value="reference">{t("Reference only")}</option>
                </select>
              </Field>
            )}
            <Field label={t("Sort by")}>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="broker">{t("Broker")}</option>
                {view === "trade" ? (
                  <>
                    <option value="charges">
                      {t("Lowest trading charges")}
                    </option>
                    <option value="profit">
                      {t("Highest estimated net profit")}
                    </option>
                    <option value="annual">
                      {t("Lowest annual trading charges")}
                    </option>
                  </>
                ) : (
                  <option value="exchange">{t("Exchange")}</option>
                )}
              </select>
            </Field>
          </div>
          <button
            type="button"
            className="secondary-action"
            onClick={resetFilters}
          >
            {t("Reset filters")}
          </button>
          <p aria-live="polite">
            {t("Matching combinations")}:{" "}
            {view === "trade" ? rows.length : prices.length} /{" "}
            {view === "trade" ? report.rows.length : allBrokers.length * 2}
          </p>
          {view === "trade" && !report.bseCategory && (
            <p>
              {t(
                "BSE not calculated: select a confirmed fee category and submit again.",
              )}
            </p>
          )}
          <div
            className="comparison-table"
            role="region"
            tabIndex={0}
            aria-labelledby="comparison-heading"
          >
            <table>
              <thead>
                <tr>
                  {(view === "trade"
                    ? [
                        "Broker / Exchange",
                        "Purchase charges",
                        "Selling charges",
                        "Total trading charges",
                        "Broker proceeds",
                        "Estimated income tax",
                        "After-tax proceeds",
                        "Net profit / loss",
                        "Return",
                        "Single-order charges",
                        "Split-order difference",
                        "Annual trading charges",
                        "Details",
                      ]
                    : [
                        "Broker / Exchange",
                        "Coverage",
                        "Brokerage per order (before GST)",
                        "DP charges (before GST)",
                        "Exchange charges",
                        "AMC",
                        "Bank to broker",
                        "Broker to bank",
                        "Other services / conditions",
                        "Sources",
                      ]
                  ).map((col) => (
                    <th key={col} scope="col">
                      {t(col)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {view === "trade"
                  ? rows.map((r) => (
                      <tr key={r.id}>
                        <th scope="row">
                          {nameFor(r.broker)}
                          <small>{r.exchange}</small>
                        </th>
                        {r.unavailable ? (
                          <td colSpan={12}>
                            {t(
                              "Tariff not configured for this date. Coverage from",
                            )}{" "}
                            {r.supportedFrom}
                          </td>
                        ) : (
                          <>
                            {[
                              r.calculation.charges.buyTotal,
                              r.calculation.charges.sellTotal,
                              r.calculation.charges.total,
                              r.calculation.result.brokerProceeds,
                              r.calculation.tax.totalTax,
                              r.calculation.result.afterTaxProceeds,
                              r.calculation.result.netProfit,
                            ].map((v, i) => (
                              <td
                                key={i}
                                className={
                                  i === 6
                                    ? Number(v) < 0
                                      ? "comparison-negative"
                                      : "comparison-positive"
                                    : undefined
                                }
                              >
                                {rupees(v)}
                              </td>
                            ))}
                            <td>
                              {pct(r.calculation.result.returnPercentage)}
                            </td>
                            <td>{rupees(r.singleOrderCharges)}</td>
                            <td>{rupees(r.splitDifference)}</td>
                            <td>{rupees(r.annualTradingCharges)}</td>
                            <td>
                              <Details row={r} />
                            </td>
                          </>
                        )}
                      </tr>
                    ))
                  : prices.map(({ id, b, exchange: ex }) => {
                      const s = supplemental[b.id];
                      return (
                        <tr key={id}>
                          <th scope="row">
                            {b.name}
                            <small>{ex}</small>
                          </th>
                          <td>
                            {t(
                              b.referenceOnly
                                ? "Reference only"
                                : "Calculated standard plan",
                            )}
                            {!b.referenceOnly && (
                              <small>
                                {t("Coverage from")}: {b.effectiveFrom}
                              </small>
                            )}
                          </td>
                          <td>{brokerageLabel(b, t)}</td>
                          <td>{dpLabel(b, t)}</td>
                          <td>
                            {ex === "NSE" ? (
                              <>
                                {rate(market.exchanges.NSE.transactionRate)} +
                                IPFT {rate(market.exchanges.NSE.ipftRate)}
                                <small>
                                  <a
                                    href={market.exchanges.NSE.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    NSE
                                  </a>{" "}
                                  · {market.lastVerified}
                                </small>
                              </>
                            ) : (
                              <>
                                {BSE_CATEGORIES.map(([id, label]) => (
                                  <small key={id}>{t(label)}</small>
                                ))}
                                <small>
                                  <a
                                    href={market.exchanges.BSE.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    BSE
                                  </a>{" "}
                                  · {market.exchanges.BSE.lastVerified}
                                </small>
                              </>
                            )}
                          </td>
                          {[s.amc, s.deposit, s.withdraw, s.service].map(
                            (v, i) => (
                              <td key={i}>
                                {t(v ?? "Not verified - check broker")}
                              </td>
                            ),
                          )}
                          <td>
                            <Sources
                              items={[
                                ...(b.source ? [b.source] : []),
                                ...(b.dpSource ? [b.dpSource] : []),
                                ...s.sources,
                              ].filter(
                                (s, i, a) =>
                                  a.findIndex((x) => x.url === s.url) === i,
                              )}
                            />
                          </td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </div>
          {(view === "trade" ? rows : prices).length === 0 && (
            <p role="status">{t("No matching combinations.")}</p>
          )}
          {view === "tariffs" && (
            <>
              <h3>{t("Common statutory charges")}</h3>
              <dl className="comparison-statutory">
                {[
                  ["STT (each side)", rate(market.sttRate)],
                  ["Stamp duty (buy only)", rate(market.stampDutyRate)],
                  ["SEBI turnover fee (each side)", rate(market.sebiRate)],
                  ["GST on applicable services", rate(market.gstRate)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{t(label)}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <Sources items={[market.source]} />
              <p>
                {t(
                  "Income tax and cess depend on your holding and annual tax situation. See the trade results for an estimate.",
                )}
              </p>
              <p>
                {t(
                  "Account and fund-transfer charges are separate from trade charges. Published rates are conditional; unverified amounts are not assumed to be free. Bank charges may differ. Standard resident individual plans only.",
                )}
              </p>
            </>
          )}
        </section>
      )}
      {view === "trade" && report && submitted && rows.length > 0 && (
        <ReportActions
          key={JSON.stringify([
            language,
            view,
            broker,
            exchange,
            query,
            sort,
            coverage,
          ])}
          kind="comparison"

          inputs={submitted}
          data={{ ...report, rows }}
          metrics={rows
            .filter((r) => !r.unavailable)
            .map((r) => [
              `${nameFor(r.broker)} / ${r.exchange} - ${t("Net profit / loss")}`,
              rupees(r.calculation.result.netProfit),
            ])}
          extraSections={[
            {
              title: t("Report filters"),
              headers: ["Item", "Value"],
              rows: [
                [t("Broker"), broker],
                [t("Exchange"), exchange],
                [t("Search"), query || "-"],
                [t("Sort by"), t(sort)],
                [
                  t("Matching combinations"),
                  `${rows.length} / ${report.rows.length}`,
                ],
              ],
            },
          ]}
        />
      )}
      {view === "tariffs" && prices.length > 0 && (
        <ReportActions
          key={JSON.stringify([
            language,
            view,
            broker,
            exchange,
            query,
            sort,
            coverage,
          ])}
          kind="tariffs"
          extraSections={[
            {
              title: t("Published pricing reference"),
              headers: [
                "Broker / Exchange",
                "Coverage",
                "Brokerage per order (before GST)",
                "DP charges (before GST)",
                "Exchange charges",
              ],
              rows: prices.map(({ b, exchange: ex }) => [
                `${b.name} / ${ex}`,
                t(
                  b.referenceOnly
                    ? "Reference only"
                    : "Calculated standard plan",
                ) + (b.effectiveFrom ? ` · ${b.effectiveFrom}` : ""),
                brokerageLabel(b, t),
                dpLabel(b, t),
                ex === "NSE"
                  ? `${rate(market.exchanges.NSE.transactionRate)} + IPFT ${rate(market.exchanges.NSE.ipftRate)}`
                  : BSE_CATEGORIES.map(([, label]) => t(label)).join(" · "),
              ]),
            },
            {
              title: t("Account and fund-transfer charges"),
              headers: [
                "Broker / Exchange",
                "AMC",
                "Bank to broker",
                "Broker to bank",
                "Other services / conditions",
              ],
              rows: prices.map(({ b, exchange: ex }) => [
                `${b.name} / ${ex}`,
                ...["amc", "deposit", "withdraw", "service"].map((k) =>
                  t(supplemental[b.id][k] ?? "Not verified - check broker"),
                ),
              ]),
            },
            {
              title: t("Common statutory charges"),
              headers: ["Item", "Value"],
              rows: [
                ["STT (each side)", rate(market.sttRate)],
                ["Stamp duty (buy only)", rate(market.stampDutyRate)],
                ["SEBI turnover fee (each side)", rate(market.sebiRate)],
                ["GST on applicable services", rate(market.gstRate)],
              ].map(([k, v]) => [t(k), v]),
            },
            {
              title: t("Sources & Rules"),
              headers: ["Source", "Source URL", "Last reviewed"],
              rows: [
                market.source,
                {
                  name: "NSE",
                  url: market.exchanges.NSE.sourceUrl,
                  lastVerified: market.lastVerified,
                },
                {
                  name: "BSE",
                  url: market.exchanges.BSE.sourceUrl,
                  lastVerified: market.exchanges.BSE.lastVerified,
                },
                ...prices.flatMap(({ b }) => [
                  b.source,
                  b.dpSource,
                  ...supplemental[b.id].sources,
                ]),
              ]
                .filter(Boolean)
                .filter((s, i, a) => a.findIndex((x) => x.url === s.url) === i)
                .map((s) => [s.name, s.url, s.lastVerified ?? "-"]),
            },
            {
              title: t("Report filters"),
              headers: ["Item", "Value"],
              rows: [
                [t("Broker"), broker],
                [t("Exchange"), exchange],
                [t("Coverage"), coverage],
                [t("Search"), query || "-"],
                [
                  t("Matching combinations"),
                  `${prices.length} / ${allBrokers.length * 2}`,
                ],
              ],
            },
          ]}
        />
      )}
      <p className="comparison-notice">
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
