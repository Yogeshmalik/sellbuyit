import { Component } from "react";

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
    return (
      <main className="app-recovery">
        <section className="panel" aria-labelledby="app-recovery-title">
          <header className="page-title">
            <p>SELLBUYIT</p>
            <h1 id="app-recovery-title">Something went wrong.</h1>
            <p>Reload the page to get back to your calculation.</p>
          </header>
          <button type="button" onClick={() => globalThis.location.reload()}>
            Reload page
          </button>
          <a href="/">Go to Stock Sale Calculator</a>
        </section>
      </main>
    );
  }
}
