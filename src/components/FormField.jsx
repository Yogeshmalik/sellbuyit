import { cloneElement, isValidElement, useId } from "react";
import { useLanguage } from "../locales/Language.jsx";

// Native disclosure: keyboard and touch accessible, no hover-only content.
function Tip({ children }) {
  const { t } = useLanguage();
  return (
    <details className="field-help">
      <summary aria-label={t("Show help")}>?</summary>
      <span>{children}</span>
    </details>
  );
}
function Field({ label, children, hint, tip, error }) {
  const { t } = useLanguage();
  const id = useId();
  const controlId = children.props?.id || id;
  const control =
    isValidElement(children) && typeof children.type !== "symbol"
      ? cloneElement(children, {
          id: controlId,
          "aria-invalid": Boolean(error),
          "aria-describedby":
            [hint && `${id}-hint`, error && `${id}-error`]
              .filter(Boolean)
              .join(" ") || undefined,
        })
      : children;
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <div className="field-label">
        <label htmlFor={controlId}>{label}</label>
        {tip && <Tip>{tip}</Tip>}
      </div>
      {control}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
      {error && (
        <small className="field-error" id={`${id}-error`}>
          {t(error)}
        </small>
      )}
    </div>
  );
}
export { Tip, Field };
