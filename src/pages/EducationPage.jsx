import ReportActions from "../reports/ReportActions.jsx";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../locales/Language.jsx";
import {
  local,
  guideCards,
  journey,
  charges,
  faqs,
  example,
} from "../content/education.js";
import { sourceGroups, sourcePath } from "../content/educationSources.js";
import { privacy, terms } from "../content/policies.js";
import "../styles/education.css";
import { reviewStatus, reviewRows } from "../utils/ruleFreshness.js";

const pageTitles = {
  guide: "How It Works",
  faq: "FAQs",
  sources: "Sources & Rules",
  privacy: "Privacy",
  terms: "Terms",
};
const descriptions = {
  guide: "Understand stock trade costs, taxes and how to use the calculators.",
  faq: "Answers about equity delivery, charges, tax, FIFO and settlement.",
  sources:
    "Official references, configured rule dates and calculation limitations.",
  privacy: "How SellBuyIt processes calculation inputs and local preferences.",
  terms: "Scope, limitations and terms for using SellBuyIt.",
};
function SourceLink({ id }) {
  const { t } = useLanguage();
  return <Link to={sourcePath(id)}>{t("See source")}</Link>;
}
function Guide() {
  const { t, language } = useLanguage();
  const l = (tuple) => local(language, tuple);
  const [answer, setAnswer] = useState(null);
  const [chargeQuery, setChargeQuery] = useState("");
  const visibleCharges = charges.filter((row) =>
    row
      .slice(0, 4)
      .flat()
      .join(" ")
      .toLocaleLowerCase()
      .includes(chargeQuery.trim().toLocaleLowerCase()),
  );
  return (
    <>
      <section className="education-section">
        <h2>{t("Start here")}</h2>
        <p>{t("Pick the calculator that answers your question.")}</p>
        <div className="education-cards">
          {guideCards.map((item) => (
            <article className="education-card" key={item.to}>
              <h3>{t(item.title)}</h3>
              <p>{l(item.text)}</p>
              <Link className="education-action" to={item.to}>
                {t("Open calculator")} →
              </Link>
            </article>
          ))}
        </div>
      </section>
      <details className="education-section education-expand">
        <summary>{t("From buying to paying tax")}</summary>
        <ol className="education-journey">
          {journey
            .filter((_, i) => i % 2 === 0)
            .map((heading, i) => (
              <li key={heading[0]}>
                <h3>{l(heading)}</h3>
                <p>{l(journey[i * 2 + 1])}</p>
              </li>
            ))}
        </ol>
        <Link to="/trade-planning">{t("Trade Planning")}</Link>
      </details>
      <section className="education-section">
        <h2 id="charges-heading">{t("Understand each charge")}</h2>
        <label className="education-search-label" htmlFor="charge-search">
          {t("Search charges")}
        </label>
        <div className="education-search">
          <input
            id="charge-search"
            type="search"
            value={chargeQuery}
            onChange={(e) => setChargeQuery(e.target.value)}
            placeholder={t("Search by charge, recipient or timing")}
          />
          <button
            className="secondary-action"
            type="button"
            onClick={() => setChargeQuery("")}
          >
            {t("Clear search")}
          </button>
        </div>
        <p aria-live="polite" className="education-count">
          {t("Charges found")}: {visibleCharges.length} / {charges.length}
        </p>
        {visibleCharges.length === 0 ? (
          <p>{t("No matching charges. Try a different word.")}</p>
        ) : (
          <div
            className="education-table"
            role="region"
            aria-labelledby="charges-heading"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  {[
                    "Charge",
                    "Who receives it",
                    "When it applies",
                    "What it means",
                    "Source",
                  ].map((label) => (
                    <th key={label} scope="col">
                      {t(label)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleCharges.map((row) => (
                  <tr key={row[0][0]}>
                    <th scope="row">{l(row[0])}</th>
                    <td>{l(row[1])}</td>
                    <td>{l(row[2])}</td>
                    <td>{l(row[3])}</td>
                    <td>
                      <SourceLink id={row[4]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {visibleCharges.length > 0 && (
          <ReportActions
            key={`${language}-${chargeQuery}`}
            kind="guide"
            extraSections={[
              {
                title: t("Understand each charge"),
                headers: [
                  "Charge",
                  "Who receives it",
                  "When it applies",
                  "What it means",
                  "Source",
                ],
                rows: visibleCharges.map((row) => [
                  ...row.slice(0, 4).map(l),
                  `https://sellbuyit.vercel.app${sourcePath(row[4])}`,
                ]),
              },
              {
                title: t("Sources & Rules"),
                headers: [
                  "Source",
                  "Source URL",
                  "Last reviewed",
                  "Configured from",
                ],
                rows: sourceGroups
                  .filter((g) => visibleCharges.some((row) => row[4] === g.id))
                  .flatMap((g) =>
                    g.links.map((s) => [
                      s.name,
                      s.url,
                      s.lastVerified ?? s.reviewed ?? "-",
                      s.effectiveFrom ?? "-",
                    ]),
                  ),
              },
              {
                title: t("Report filters"),
                headers: ["Item", "Value"],
                rows: [
                  [t("Search charges"), chargeQuery || "-"],
                  [
                    t("Charges found"),
                    `${visibleCharges.length} / ${charges.length}`,
                  ],
                ],
              },
            ]}
          />
        )}
      </section>
      <details className="education-section education-expand">
        <summary>{t("Try an example")}</summary>
        <p>{l(example.question)}</p>
        <div className="education-options">
          {example.options.map((option, i) => (
            <button
              className="secondary-action"
              type="button"
              key={option}
              aria-pressed={answer === i}
              onClick={() => setAnswer(i)}
            >
              {option}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {answer !== null && (
            <div className="education-feedback">
              <strong>
                {t(
                  answer === example.correct
                    ? "Correct."
                    : "Not quite. See the breakdown below.",
                )}
              </strong>
              <p>{l(example.explanation)}</p>
              <button
                type="button"
                className="secondary-action"
                onClick={() => setAnswer(null)}
              >
                {t("Try again")}
              </button>
            </div>
          )}
        </div>
      </details>
      <section className="education-section">
        <h2>{t("Compare brokers and exchanges")}</h2>
        <p>
          {t(
            "Enter one hypothetical trade and see how its costs differ. Or check published account tariffs without entering trade details.",
          )}
        </p>
        <Link to="/compare">{t("Compare")}</Link>
      </section>
      <section className="education-section">
        <h2>{t("Before relying on a result")}</h2>
        <p>
          {t(
            "This tool estimates resident Indian listed-equity delivery trades under supported standard plans. It does not place orders, recommend securities, calculate a full annual tax return or automatically allocate FIFO lots. Verify the assumptions and your broker statements.",
          )}
        </p>
      </section>
    </>
  );
}
function FAQ() {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState("");
  const l = (tuple) => local(language, tuple);
  const normalized = query.trim().toLocaleLowerCase();
  const filtered = faqs.filter((item) =>
    [...item.q, ...item.a].join(" ").toLocaleLowerCase().includes(normalized),
  );
  return (
    <section className="education-section">
      <label className="education-search-label" htmlFor="faq-search">
        {t("Search questions")}
      </label>
      <div className="education-search">
        <input
          type="search"
          id="faq-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("Search by word or topic (e.g. FIFO, tax, DP)")}
        />
        <button
          type="button"
          className="secondary-action"
          onClick={() => setQuery("")}
        >
          {t("Clear search")}
        </button>
      </div>
      <p aria-live="polite" className="education-count">
        {t("Questions found")}: {filtered.length} / {faqs.length}
      </p>
      {filtered.length === 0 ? (
        <p>{t("No matching questions. Try a different word.")}</p>
      ) : (
        filtered.map((item) => (
          <details className="education-faq" key={item.id}>
            <summary>{l(item.q)}</summary>
            <p>{l(item.a)}</p>
            {item.id === "wait" && <p><Link to="/sell-or-wait">{t("Sell Today or Wait")}</Link></p>}
            {item.id === "fifo" && <p><Link to="/trade-planning">{t("Trade Planning")}</Link></p>}
            <SourceLink id={item.source} />
          </details>
        ))
      )}
    </section>
  );
}
function Sources() {
  const { t } = useLanguage();
  const due = reviewRows(sourceGroups).filter(
    (row) => row.state !== "recorded",
  ).length;
  return (
    <>
      <p className="education-notice">
        {t(
          "Configured rule review dates are inherited from the financial rules. They are not a new certification of every rate. Educational references have separate review dates. Official pages may change; verify before relying on an estimate.",
        )}
      </p>
      {due > 0 && (
        <p className="education-notice rule-review-due">
          {t(
            "Some sources need a fresh review or have no valid recorded date. This is a maintenance reminder, not a finding that a rate is wrong.",
          )}{" "}
          ({due})
        </p>
      )}
      <div className="education-source-nav">
        {sourceGroups.map((group) => (
          <a href={`#${group.id}`} key={group.id}>
            {t(group.label)}
          </a>
        ))}
      </div>
      {sourceGroups.map((group) => (
        <section className="education-section" key={group.id} id={group.id}>
          <h2>{t(group.label)}</h2>
          <ul className="education-sources">
            {group.links.map((link, index) => (
              <li key={`${link.url}-${index}`}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.name} ↗
                </a>
                <div className="education-source-meta">
                  {link.effectiveFrom && (
                    <span>
                      {t("Configured from")}:{" "}
                      <time dateTime={link.effectiveFrom}>
                        {link.effectiveFrom}
                      </time>
                    </span>
                  )}
                  {link.lastVerified && (
                    <span>
                      {t("Rule review recorded")}:{" "}
                      <time dateTime={link.lastVerified}>
                        {link.lastVerified}
                      </time>
                    </span>
                  )}
                  {link.reviewed && (
                    <span>
                      {t("Reference reviewed")}:{" "}
                      <time dateTime={link.reviewed}>{link.reviewed}</time>
                    </span>
                  )}
                </div>
                {reviewStatus(link.lastVerified ?? link.reviewed).state !==
                  "recorded" && (
                  <small className="rule-review-due">
                    {t("Review due or date unavailable")}
                  </small>
                )}
                {link.note && <p>{t(link.note)}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
function Policy({ kind }) {
  const { language, t } = useLanguage();
  return (
    <>
      <p className="education-notice">
        {t("Policy draft for operator review")} · {t("Last updated")}:{" "}
        <time dateTime="2026-11-27">2026-11-27</time>
      </p>
      {(kind === "privacy" ? privacy : terms).map(([title, text]) => (
        <section className="education-section" key={title[0]}>
          <h2>{local(language, title)}</h2>
          <p>{local(language, text)}</p>
        </section>
      ))}
    </>
  );
}
export default function EducationPage({ kind = "guide" }) {
  const { t } = useLanguage();
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const target = hash
      ? document.getElementById(hash.slice(1))
      : document.getElementById("education-title");
    target?.scrollIntoView?.({ block: "start", behavior: "instant" });
  }, [pathname, hash]);
  return (
    <main className="education-page" aria-labelledby="education-title">
      <header className="page-title">
        <h1 id="education-title">{t(pageTitles[kind])}</h1>
        <p>{t(descriptions[kind])}</p>
      </header>
      {kind === "guide" ? (
        <Guide />
      ) : kind === "faq" ? (
        <FAQ />
      ) : kind === "sources" ? (
        <Sources />
      ) : (
        <Policy kind={kind} />
      )}
      <nav className="education-related" aria-label={t("Help and policies")}>
        {Object.entries({
          guide: "/how-it-works",
          faq: "/faq",
          sources: "/sources",
          privacy: "/privacy",
          terms: "/terms",
        })
          .filter(([key]) => key !== kind)
          .map(([key, to]) => (
            <Link key={key} to={to}>
              {t(pageTitles[key])}
            </Link>
          ))}
      </nav>
    </main>
  );
}
