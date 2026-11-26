// Project root: npm test; this suite: npm exec -- vitest run tests/unit/stage6-reports-ui.test.jsx
import { afterEach, describe, it, expect, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LanguageProvider } from "../../src/locales/Language.jsx";
import ReportActions from "../../src/reports/ReportActions.jsx";
import ScenarioRestore from "../../src/reports/ScenarioRestore.jsx";
import { scenarioUrl } from "../../src/reports/scenario.js";
import { translate } from "../../src/locales/translate.js";
afterEach(() => {
  cleanup();
  globalThis.localStorage.clear();
  vi.restoreAllMocks();
});
const inputs = {
  broker: "zerodha",
  exchange: "NSE",
  holdingType: "short",
  quantity: "100",
  buyPrice: "100",
  sellPrice: "120",
  annualTaxableIncome: "1000000",
};
const data = {
  result: { netProfit: "1000.01" },
  charges: { items: [], total: "0.00" },
  tax: { totalTax: "100.00" },
  transaction: { ruleRevision: "test-v1" },
};
function show() {
  return render(
    <LanguageProvider>
      <ReportActions
        kind="sale"
        inputs={inputs}
        data={data}
        scenarioKind="sale"
        metrics={[["Net profit / loss", "₹1000.01"]]}
      />
    </LanguageProvider>,
  );
}
describe("Stage 6 report controls", () => {
  it("defaults to no financial information in links or image and prepares a print sheet from the result", () => {
    show();
    fireEvent.click(
      screen.getByRole("button", { name: "Reports and sharing" }),
    );
    for (const box of screen.getAllByRole("checkbox"))
      expect(box).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Create link" }));
    expect(
      screen.getByRole("textbox", { name: "Share a link" }).value,
    ).not.toContain("#scenario=");
    fireEvent.click(screen.getByRole("button", { name: "Prepare PDF" }));
    expect(document.body.querySelector(".sbi-report-sheet")).toHaveTextContent(
      "₹1000.01",
    );
    expect(document.body.querySelector(".sbi-report-sheet")).toHaveTextContent(
      "test-v1",
    );
  });
  it("requires explicit review and apply before using a shared scenario", () => {
    const apply = vi.fn();
    const url = new URL(
      scenarioUrl("https://sellbuyit.vercel.app", "sale", inputs),
    );
    render(
      <MemoryRouter initialEntries={[url.pathname + url.hash]}>
        <LanguageProvider>
          <ScenarioRestore kind="sale" onApply={apply} />
        </LanguageProvider>
      </MemoryRouter>,
    );
    expect(apply).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getByRole("button", { name: "Review shared inputs" }),
    );
    expect(apply).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Apply inputs" }));
    expect(apply).toHaveBeenCalledWith(
      expect.objectContaining({ buyPrice: "100" }),
      { shared: true },
    );
    expect(apply.mock.calls[0][0]).not.toHaveProperty("annualTaxableIncome");
  });
  it("localizes the export controls", () => {
    globalThis.localStorage.setItem("sellbuyit.language.v1", "hi");
    show();
    expect(
      screen.getByRole("button", {
        name: translate("hi", "Reports and sharing"),
      }),
    ).toBeInTheDocument();
  });
});
