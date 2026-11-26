import { useState } from "react";
import { useLanguage } from "../locales/Language.jsx";
import { quickMath } from "../utils/quickMath.js";
const operators = ["+", "−", "×", "÷"];
const keys = [
  "AC",
  "⌫",
  "%",
  "÷",
  "7",
  "8",
  "9",
  "×",
  "4",
  "5",
  "6",
  "−",
  "1",
  "2",
  "3",
  "+",
  "0",
  ".",
  "=",
];
const initial = { display: "0", left: null, op: null, fresh: true };
export default function QuickCalculator() {
  const { t } = useLanguage();
  const [state, setState] = useState(initial);
  const [copyStatus, setCopyStatus] = useState("");
  const press = (key) => {
    setCopyStatus("");
    setState((s) => {
      if (key === "AC") return initial;
      if (key === "⌫")
        return {
          ...s,
          display:
            s.fresh ||
            s.display.length <= 1 ||
            s.display === "Error" ||
            /^-\d$/.test(s.display)
              ? "0"
              : s.display.slice(0, -1),
          fresh: false,
        };
      if (key === "%")
        return {
          ...s,
          display: quickMath(s.display, "100", "÷") ?? "Error",
          fresh: false,
        };
      if (operators.includes(key) || key === "=") {
        const value =
          s.op && !s.fresh
            ? quickMath(s.left, s.display, s.op)
            : s.display === "Error"
              ? null
              : s.display;
        if (value === null) return { ...initial, display: "Error" };
        return {
          display: value,
          left: key === "=" ? null : value,
          op: key === "=" ? null : key,
          fresh: true,
        };
      }
      if (!/^[0-9.]$/.test(key)) return s;
      if (s.fresh || s.display === "Error" || s.display === "0")
        return { ...s, display: key === "." ? "0." : key, fresh: false };
      if (s.display.length >= 24 || (key === "." && s.display.includes(".")))
        return s;
      return { ...s, display: s.display + key, fresh: false };
    });
  };
  const keyboard = (event) => {
    const key =
      {
        "*": "×",
        "/": "÷",
        "-": "−",
        Enter: "=",
        Backspace: "⌫",
        Escape: "AC",
      }[event.key] || event.key;
    if (
      keys.includes(key) &&
      !(event.key === "Enter" && event.target.tagName === "BUTTON")
    ) {
      event.preventDefault();
      press(key);
    }
  };
  return (
    <details className="quick-calculator">
      <summary>{t("Open quick calculator")}</summary>
      <div className="quick-calculator__body" onKeyDown={keyboard}>
        <p>
          {t(
            "Basic arithmetic only. Percent divides the displayed number by 100.",
          )}
        </p>
        <output aria-live="polite" className="quick-calculator__display">
          {state.display === "Error" ? t("Invalid calculation") : state.display}
        </output>
        <div className="quick-calculator__keys">
          {keys.map((key) => (
            <button
              type="button"
              key={key}
              aria-label={
                key === "AC"
                  ? t("Clear calculator")
                  : key === "⌫"
                    ? t("Delete digit")
                    : key
              }
              onClick={() => press(key)}
            >
              {key}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="secondary-action"
          onClick={async () => {
            try {
              await globalThis.navigator.clipboard.writeText(state.display);
              setCopyStatus("Copied");
            } catch {
              setCopyStatus("Select and copy the displayed number manually.");
            }
          }}
          disabled={state.display === "Error"}
        >
          {t("Copy result")}
        </button>
        <small role="status">{t(copyStatus)}</small>
      </div>
    </details>
  );
}
