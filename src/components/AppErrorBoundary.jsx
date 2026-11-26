import { Component } from "react";
import { useLanguage } from "../locales/Language.jsx";

export default class AppErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    // Keep diagnostics local; never send calculator entries to a logging service.
    globalThis.console.error(
      "SellBuyIt could not render:",
      error?.name || "Error",
    );
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <Recovery />;
  }
}

function Recovery() {
  const { t } = useLanguage();
  return (
    <main className="app-recovery">
      <section className="panel" aria-labelledby="app-recovery-title">
        <header className="page-title">
          <p>SELLBUYIT</p>
          <h1 id="app-recovery-title">{t("Something went wrong.")}</h1>
          <p>{t("Reload the page to get back to your calculation.")}</p>
        </header>
        <button type="button" onClick={() => globalThis.location.reload()}>
          {t("Reload page")}
        </button>
        <a href="/">{t("Go to Stock Sale Calculator")}</a>
      </section>
    </main>
  );
}
