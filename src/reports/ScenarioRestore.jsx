import { useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../locales/Language.jsx";
import { parseScenario, parseScenarioFragment } from "./scenario.js";
import { makeReport } from "./reportModel.js";
import "../styles/reports.css";

export default function ScenarioRestore({ kind, onApply }) {
  const { t, language } = useLanguage();
  const location = useLocation(),
    navigate = useNavigate();
  const [open, setOpen] = useState(false),
    [candidate, setCandidate] = useState(null),
    [status, setStatus] = useState("");
  const readId = useRef(0);
  const shared = location.hash.startsWith("#scenario=");
  const loadLink = () => {
    readId.current++;
    setCandidate(null);
    try {
      const inputs = parseScenarioFragment(location.hash, kind);
      if (!inputs) throw new Error();
      setCandidate({ inputs, shared: true });
      setOpen(true);
      setStatus("Review imported inputs before applying.");
    } catch {
      setStatus("Invalid or unsupported scenario file or link.");
    }
  };
  const loadFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const id = ++readId.current;
    setCandidate(null);
    try {
      if (file.size > 100000) throw new Error();
      const inputs = parseScenario(await file.text(), kind);
      if (id !== readId.current) return;
      setCandidate({ inputs, shared: false });
      setStatus("Review imported inputs before applying.");
    } catch {
      if (id === readId.current)
        setStatus("Invalid or unsupported scenario file or link.");
    }
  };
  const apply = () => {
    try {
      onApply(candidate.inputs, { shared: candidate.shared });
      setCandidate(null);
      setStatus("Inputs loaded. Review assumptions and calculate again.");
      if (shared)
        navigate(location.pathname + location.search, { replace: true });
    } catch {
      setStatus("Could not load scenario.");
    }
  };
  const sections = candidate
    ? makeReport({
        kind: kind === "planning" ? candidate.inputs.mode : kind,
        inputs: candidate.inputs,
        t,
        language,
      }).sections
    : [];
  return (
    <section className="scenario-restore">
      <button
        type="button"
        className="secondary-action"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          readId.current++;
          setCandidate(null);
          setStatus("");
        }}
      >
        {t(open ? "Close scenario import" : "Open saved scenario")}
      </button>
      {shared && (
        <button type="button" className="secondary-action" onClick={loadLink}>
          {t("Review shared inputs")}
        </button>
      )}
      {open && (
        <div className="report-actions-body">
          <p>
            {t(
              "Open a scenario from this calculator. Imported data is untrusted and never calculated automatically. Current rules will be used when you submit again.",
            )}
          </p>
          <label>
            {t("Select scenario JSON file")}
            <input
              type="file"
              accept=".json,application/json"
              onChange={loadFile}
            />
          </label>
          {candidate && (
            <>
              {["sale", "target", "maximum"].includes(kind) && (
                <p>
                  {t(
                    "Applying inputs turns off Remember trade inputs and clears previously saved trade inputs.",
                  )}
                </p>
              )}
              <p>
                {t(
                  candidate.shared
                    ? "Shared inputs omit dates, tax information and targets. Enter the missing values yourself."
                    : "This replaces the current draft. Review every imported field.",
                )}
              </p>
              <div
                className="scenario-preview"
                tabIndex={0}
                role="region"
                aria-label={t("Submitted inputs")}
              >
                {sections.map((s, i) => (
                  <section key={i}>
                    <h4>{s.title}</h4>
                    <dl>
                      {s.rows.map((r, j) => (
                        <div key={j}>
                          <dt>{r[0]}</dt>
                          <dd>{r[1]}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ))}
              </div>
              <div className="report-buttons">
                <button
                  type="button"
                  className="secondary-action"
                  onClick={apply}
                >
                  {t("Apply inputs")}
                </button>
                <button
                  type="button"
                  className="secondary-action"
                  onClick={() => {
                    setCandidate(null);
                    setStatus("");
                  }}
                >
                  {t("Cancel")}
                </button>
              </div>
            </>
          )}
        </div>
      )}
      <p role="status">{t(status)}</p>
    </section>
  );
}
