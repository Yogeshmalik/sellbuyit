import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { useLanguage } from "../locales/Language.jsx";
import {
  makeReport,
  reportCsv,
  reportFilename,
  reportNames,
  reportTime,
} from "./reportModel.js";
import { downloadFile, makeCard } from "./browserFiles.js";
import "../styles/reports.css";

function PrintSheet({ report, t }) {
  return (
    <article className="sbi-report-sheet" lang={document.documentElement.lang}>
      <header>
        <strong className="report-brand">
          Sell<span>Buy</span>It
        </strong>
        <p>{t("Independent financial estimate")}</p>
        <h1>{report.title}</h1>
        <p>
          {t("Generated")}: {report.time.label} · {t("Report format")}:{" "}
          {report.version}
        </p>
      </header>
      {report.notices.map((note, i) => (
        <p key={i} className="report-notice">
          {note}
        </p>
      ))}
      {report.sections.map((s, i) => (
        <section key={i}>
          <h2>{s.title}</h2>
          <table>
            <thead>
              <tr>
                {s.headers.map((h, j) => (
                  <th scope="col" key={j}>
                    {t(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.rows.map((row, j) => (
                <tr key={j}>
                  {row.map((v, k) =>
                    k === 0 ? (
                      <th scope="row" key={k}>
                        {v}
                      </th>
                    ) : (
                      <td
                        key={k}
                        className={
                          String(v).startsWith("https://")
                            ? "report-source"
                            : /^(₹-|-₹)/.test(String(v))
                              ? "report-negative"
                              : s.headers.length === 2 &&
                                  k === 1 &&
                                  row[0] === t("Net profit / loss") &&
                                  String(v).startsWith("₹")
                                ? "report-positive"
                                : undefined
                        }
                      >
                        {String(v).startsWith("https://") &&
                        !/\s/.test(String(v)) ? (
                          <a href={v} className="report-source">
                            {v}
                          </a>
                        ) : (
                          v
                        )}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      <footer>SellBuyIt · sellbuyit.vercel.app · {report.time.label}</footer>
    </article>
  );
}
function printReport(report) {
  const oldTitle = document.title;
  document.title = reportFilename(report.kind, report.time, "pdf").replace(
    /\.pdf$/,
    "",
  );
  document.body.classList.add("sbi-printing");
  document.documentElement.classList.add("sbi-printing");
  const restore = () => {
    document.body.classList.remove("sbi-printing");
    document.documentElement.classList.remove("sbi-printing");
    if (
      document.title ===
      reportFilename(report.kind, report.time, "pdf").replace(/\.pdf$/, "")
    )
      document.title = oldTitle;
    globalThis.removeEventListener("afterprint", restore);
  };
  globalThis.addEventListener("afterprint", restore, { once: true });
  try {
    globalThis.print();
  } catch (error) {
    restore();
    throw error;
  }
  // Safari may return before its print sheet closes. Keep print styling until afterprint.
  return restore;
}
export default function ReportActions({
  kind,
  inputs,
  data,
  extraSections,
  metrics = [],
}) {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false),
    [report, setReport] = useState(null),
    [status, setStatus] = useState(""),
    [selected, setSelected] = useState([]),
    [card, setCard] = useState(null),
    [busy, setBusy] = useState(false);
  const cleanup = useRef(null),
    generation = useRef(0);
  const build = () =>
    makeReport({ kind, inputs, data, extraSections, t, language });
  // Close exports whenever the originating result, selected filter or language changes.
  useEffect(
    () => () => {
      cleanup.current?.();
      generation.current++;
    },
    [],
  );
  useEffect(
    () => () => {
      if (card?.url) globalThis.URL.revokeObjectURL(card.url);
    },
    [card],
  );
  const onPrint = () => {
    try {
      cleanup.current?.();
      const next = build();
      // Commit the print portal before invoking the browser dialog.
      flushSync(() => setReport(next));
      cleanup.current = printReport(next);
      setStatus("Choose Save as PDF in your browser print dialog.");
    } catch {
      setStatus("Printing is unavailable in this browser. Try CSV instead.");
    }
  };
  const onCsv = () => {
    try {
      const r = build();
      downloadFile(
        new globalThis.Blob([reportCsv(r)], { type: "text/csv;charset=utf-8" }),
        reportFilename(kind, r.time, "csv"),
      );
      setStatus("CSV download requested.");
    } catch {
      setStatus("Export failed. Please try again.");
    }
  };
  const createCard = async () => {
    const token = ++generation.current;
    setBusy(true);
    try {
      const time = reportTime(),
        blob = await makeCard({
          title: t(reportNames[kind][0]),
          metrics: metrics
            .filter(([label]) => selected.includes(label))
            .map(([label, value]) => [t(label), value]),
          time,
          t,
        });
      if (token !== generation.current) return;
      setCard({
        blob,
        url: globalThis.URL.createObjectURL(blob),
        filename: reportFilename(kind, time, "png"),
      });
      setStatus("Image ready. Review before sharing.");
    } catch {
      if (token === generation.current)
        setStatus("Image export is unavailable in this browser.");
    } finally {
      if (token === generation.current) setBusy(false);
    }
  };
  const shareCard = async () => {
    try {
      const file = new globalThis.File([card.blob], card.filename, {
        type: "image/png",
      });
      const nav = globalThis.navigator;
      if (!nav.canShare?.({ files: [file] })) {
        setStatus("Native sharing is unavailable. Download the image instead.");
        return;
      }
      await nav.share({ files: [file], title: t(reportNames[kind][0]) });
    } catch (error) {
      if (error?.name !== "AbortError")
        setStatus("Native sharing is unavailable. Download the image instead.");
    }
  };
  return (
    <section className="report-actions" aria-label={t("Reports and sharing")}>
      <button
        type="button"
        className="secondary-action"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setReport(null);
          setStatus("");
          setCard(null);
          setSelected([]);
          cleanup.current?.();
          cleanup.current = null;
          generation.current++;
          setBusy(false);
        }}
      >
        {t(open ? "Close exports" : "Reports and sharing")}
      </button>
      {open && (
        <div className="report-actions-body">
          <p>
            {t(
              "Reports include your inputs and detailed results. Files are created on this device; anyone you send them to can read them.",
            )}
          </p>
          <div className="report-buttons">
            <button type="button" className="primary-action" onClick={onPrint}>
              {t("Print / Save as PDF")}
            </button>
            <button type="button" className="secondary-action" onClick={onCsv}>
              {t("Download CSV")}
            </button>
          </div>
          {report &&
            createPortal(<PrintSheet report={report} t={t} />, document.body)}
          {metrics.length > 0 && (
            <details className="report-image-options">
              <summary>{t("Shareable image")}</summary>
              <fieldset aria-label={t("Shareable image")}>
                <p>
                  {t(
                    "No financial figures are included unless you select them. Review the image before sharing.",
                  )}
                </p>
                {metrics.map(([label, value]) => (
                  <label key={label} className="report-check">
                    <input
                      type="checkbox"
                      checked={selected.includes(label)}
                      disabled={
                        busy ||
                        (!selected.includes(label) && selected.length >= 5)
                      }
                      onChange={(e) => {
                        setSelected((s) =>
                          e.target.checked
                            ? [...s, label]
                            : s.filter((x) => x !== label),
                        );
                        setCard(null);
                      }}
                    />
                    {t(label)} - {value}
                  </label>
                ))}
                <button
                  type="button"
                  className="secondary-action"
                  disabled={busy}
                  onClick={createCard}
                >
                  {t(busy ? "Preparing image…" : "Prepare image")}
                </button>
                {card && (
                  <>
                    <img
                      className="report-card-image"
                      src={card.url}
                      alt={t("Shareable image")}
                    />
                    <div className="report-buttons">
                      <button
                        type="button"
                        className="secondary-action"
                        onClick={() => downloadFile(card.blob, card.filename)}
                      >
                        {t("Download image")}
                      </button>
                      <button
                        type="button"
                        className="secondary-action"
                        onClick={shareCard}
                      >
                        {t("Share image")}
                      </button>
                    </div>
                  </>
                )}
              </fieldset>
            </details>
          )}
          <p role="status" aria-live="polite">
            {t(status)}
          </p>
        </div>
      )}
    </section>
  );
}
