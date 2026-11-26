import { useState } from "react";
import { useLanguage } from "../locales/Language.jsx";
import {
  readHistory,
  saveHistory,
  clearHistory,
} from "../utils/scenarioHistory.js";
import { cleanInputs } from "../reports/scenario.js";
import { makeReport } from "../reports/reportModel.js";

export default function ScenarioHistory({ kind, values, onApply }) {
  const { t, language } = useLanguage();
  const [entries, setEntries] = useState(() => readHistory(kind));
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const beginSave = () => {
    try {
      setPreview({
        save: true,
        inputs: cleanInputs(kind, values, { publicOnly: true }),
      });
      setStatus("");
    } catch {
      setStatus("These inputs could not be saved. Check the values first.");
    }
  };
  const confirm = () => {
    if (preview.save) {
      if (!saveHistory(kind, preview.inputs)) {
        setStatus(
          "Local history is unavailable. You can still calculate normally.",
        );
        return;
      }
      setEntries(readHistory(kind));
      setStatus("Basic inputs saved on this device.");
    } else {
      try {
        onApply(preview.inputs, { shared: true });
        setStatus("Inputs loaded. Review assumptions and calculate again.");
      } catch {
        setStatus("Could not load scenario.");
        return;
      }
    }
    setPreview(null);
  };
  const remove = () => {
    if (clearHistory()) {
      setEntries([]);
      setPreview(null);
      setConfirmClear(false);
      setStatus("Local scenario history cleared.");
    } else
      setStatus(
        "Could not clear local history. Clear this site’s browser data.",
      );
  };
  const sections = preview
    ? makeReport({ kind, inputs: preview.inputs, t, language }).sections
    : [];
  return (
    <details className="local-history stage8-panel">
      <summary>
        {t("Local scenario history")} ({entries.length})
      </summary>
      <p>
        {t(
          "Nothing is saved automatically. Save up to five basic drafts per calculator on this browser. Dates, targets, tax details and results are excluded. Anyone using this browser profile may see saved drafts.",
        )}
      </p>
      <div className="stage8-actions">
        <button className="secondary-action" type="button" onClick={beginSave}>
          {t("Review current inputs to save")}
        </button>
        <button
          className="secondary-action"
          type="button"
          onClick={() => setConfirmClear(true)}
        >
          {t("Clear all local history")}
        </button>
      </div>
      {confirmClear && (
        <div>
          <p>
            {t(
              "Remove saved drafts for all three calculators from this browser?",
            )}
          </p>
          <div className="stage8-actions">
            <button type="button" className="secondary-action" onClick={remove}>
              {t("Clear all local history")}
            </button>
            <button
              type="button"
              className="secondary-action"
              onClick={() => setConfirmClear(false)}
            >
              {t("Cancel")}
            </button>
          </div>
        </div>
      )}
      {entries.length ? (
        <ol>
          {entries.map((entry, index) => (
            <li key={`${entry.savedAt}-${index}`}>
              <time dateTime={entry.savedAt}>
                {new Intl.DateTimeFormat(
                  language === "hi" ? "hi-IN" : "en-IN",
                  {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Kolkata",
                  },
                ).format(new Date(entry.savedAt))}{" "}
                IST
              </time>{" "}
              <button
                type="button"
                className="secondary-action"
                onClick={() => {
                  setPreview({ save: false, inputs: entry.inputs });
                  setStatus("");
                }}
              >
                {t("Review saved draft")}
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p>{t("No saved drafts for this calculator.")}</p>
      )}
      {preview && (
        <div className="stage8-preview">
          <h3>
            {t(
              preview.save ? "Review before saving" : "Review before applying",
            )}
          </h3>
          <p>
            {t(
              preview.save
                ? "Only the fields below will be saved."
                : "This replaces the current draft and clears its remembered trade inputs. Re-enter missing dates, targets and tax assumptions before calculating.",
            )}
          </p>
          {sections.map((section, index) => (
            <section key={index}>
              <h4>{section.title}</h4>
              <dl>
                {section.rows.map((row, i) => (
                  <div key={i}>
                    <dt>{row[0]}</dt>
                    <dd>{row[1]}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <div className="stage8-actions">
            <button
              className="secondary-action"
              type="button"
              onClick={confirm}
            >
              {t(preview.save ? "Save basic draft" : "Apply inputs")}
            </button>
            <button
              type="button"
              className="secondary-action"
              onClick={() => setPreview(null)}
            >
              {t("Cancel")}
            </button>
          </div>
        </div>
      )}
      <p role="status">{t(status)}</p>
    </details>
  );
}
