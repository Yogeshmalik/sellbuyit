// Run from the root: npm test or npm exec -- vitest run tests/unit/stage4-comparison-ui.test.jsx
import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ComparisonPage from "../../src/pages/ComparisonPage.jsx";
import { LanguageProvider } from "../../src/locales/Language.jsx";
import { translate } from "../../src/locales/translate.js";
afterEach(() => {
  cleanup();
  globalThis.localStorage.clear();
});
function show() {
  return render(
    <MemoryRouter initialEntries={["/compare"]}>
      <LanguageProvider>
        <ComparisonPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
}
describe("Stage 4 comparison interface", () => {
  it("shows all tariff rows, filters by exchange and reference coverage, and resets", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Compare pricing" }));
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(15);
    fireEvent.change(screen.getByLabelText("Exchange"), {
      target: { value: "BSE" },
    });
    expect(within(table).getAllByRole("row")).toHaveLength(8);
    fireEvent.change(screen.getByLabelText("Coverage"), {
      target: { value: "reference" },
    });
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    fireEvent.change(screen.getByLabelText("Search"), {
      target: { value: "not-a-broker" },
    });
    expect(screen.getByText("No matching combinations.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(within(table).getAllByRole("row")).toHaveLength(15);
  });
  it("does not assume BSE eligibility or persist comparison drafts", () => {
    show();
    expect(screen.getByLabelText("BSE fee category")).toHaveValue("");
    expect(screen.getByLabelText("Average buy price")).toHaveValue("");
    fireEvent.change(screen.getByLabelText("Average buy price"), {
      target: { value: "123" },
    });
    expect(
      globalThis.localStorage.getItem("sellbuyit.trade-inputs.v1"),
    ).toBeNull();
  });
  it("renders the Hindi title and view labels", () => {
    globalThis.localStorage.setItem("sellbuyit.language.v1", "hi");
    show();
    expect(
      screen.getByRole("heading", {
        name: translate("hi", "Compare brokers and exchanges"),
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: translate("hi", "Compare pricing") }),
    ).toBeInTheDocument();
  });
});
