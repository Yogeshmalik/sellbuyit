import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../locales/Language.jsx";

// Hover for a mouse, focus for a keyboard, tap for touch. A portal keeps help
// out of clipping table/field containers and preserves input alignment.
function Tip({ children }) {
  const { t } = useLanguage();
  const id = useId();
  const trigger = useRef(null);
  const bubble = useRef(null);
  const timer = useRef(null);
  const pointer = useRef(null);
  const keyboardFocus = useRef(false);
  const [open, setOpen] = useState(false);
  function show() {
    globalThis.clearTimeout(timer.current);
    setOpen(true);
  }
  function hide() {
    globalThis.clearTimeout(timer.current);
    setOpen(false);
  }
  function leave() {
    globalThis.clearTimeout(timer.current);
    if (!keyboardFocus.current)
      timer.current = globalThis.setTimeout(() => setOpen(false), 160);
  }
  useEffect(() => () => globalThis.clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    if (!open) return;
    const anchor = trigger.current;
    const panel = bubble.current;
    if (!anchor || !panel) return;
    const viewWindow = document.defaultView;
    const position = () => {
      const a = anchor.getBoundingClientRect();
      const view = viewWindow.visualViewport;
      const x = view?.offsetLeft ?? 0;
      const y = view?.offsetTop ?? 0;
      const w = view?.width ?? document.documentElement.clientWidth;
      const h = view?.height ?? viewWindow.innerHeight;
      const margin = 8;
      panel.style.maxWidth = `${Math.min(280, Math.max(0, w - margin * 2))}px`;
      panel.style.maxHeight = `${Math.max(0, h - margin * 2)}px`;
      const p = panel.getBoundingClientRect();
      const left = Math.max(
        x + margin,
        Math.min(a.left + (a.width - p.width) / 2, x + w - p.width - margin),
      );
      const below = a.bottom + margin;
      const above = a.top - margin - p.height;
      const preferred = below + p.height <= y + h - margin ? below : above;
      panel.style.left = `${left}px`;
      panel.style.top = `${Math.max(y + margin, Math.min(preferred, y + h - p.height - margin))}px`;
    };
    const dismissOutside = (event) => {
      if (!anchor.contains(event.target) && !panel.contains(event.target))
        setOpen(false);
    };
    const dismissEscape = (event) => {
      if (event.key === "Escape") {
        globalThis.clearTimeout(timer.current);
        setOpen(false);
      }
    };
    position();
    viewWindow.addEventListener("resize", position);
    viewWindow.addEventListener("scroll", position, true);
    viewWindow.visualViewport?.addEventListener("resize", position);
    viewWindow.visualViewport?.addEventListener("scroll", position);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissEscape);
    return () => {
      viewWindow.removeEventListener("resize", position);
      viewWindow.removeEventListener("scroll", position, true);
      viewWindow.visualViewport?.removeEventListener("resize", position);
      viewWindow.visualViewport?.removeEventListener("scroll", position);
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissEscape);
    };
  }, [open, children]);
  return (
    <>
      <button
        ref={trigger}
        className="field-help"
        type="button"
        aria-label={t("Show help")}
        aria-describedby={id}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse" || event.pointerType === "pen")
            show();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") leave();
        }}
        onPointerDown={(event) => {
          pointer.current = event.pointerType;
        }}
        onFocus={() => {
          keyboardFocus.current = pointer.current === null;
          if (keyboardFocus.current) show();
        }}
        onBlur={() => {
          keyboardFocus.current = false;
          pointer.current = null;
          hide();
        }}
        onClick={(event) => {
          if (pointer.current === "touch" || (event.detail === 0 && !open)) {
            if (open) hide();
            else show();
          }
          pointer.current = null;
        }}
      >
        ?
      </button>
      {createPortal(
        <span
          ref={bubble}
          id={id}
          role="tooltip"
          className="field-tooltip"
          hidden={!open}
          onPointerEnter={() => globalThis.clearTimeout(timer.current)}
          onPointerLeave={(event) => {
            if (event.pointerType !== "touch") leave();
          }}
        >
          {children}
        </span>,
        document.body,
      )}
    </>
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
            [
              children.props["aria-describedby"],
              hint && `${id}-hint`,
              error && `${id}-error`,
            ]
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
      <div className="field-feedback">
        {hint && <small id={`${id}-hint`}>{hint}</small>}
        {error && (
          <small className="field-error" id={`${id}-error`}>
            {t(error)}
          </small>
        )}
      </div>
    </div>
  );
}
export { Tip, Field };
