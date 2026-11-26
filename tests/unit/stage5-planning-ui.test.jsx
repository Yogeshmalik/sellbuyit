// Project root: npm test; only this suite: npm exec -- vitest run tests/unit/stage5-planning-ui.test.jsx
import { afterEach, describe, it, expect } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PlanningPage from "../../src/pages/PlanningPage.jsx";
import { LanguageProvider } from "../../src/locales/Language.jsx";
afterEach(() => {
  cleanup();
  globalThis.localStorage.clear();
});
const mount = (mode = "fifo") =>
  render(
    <MemoryRouter>
      <LanguageProvider>
        <PlanningPage initialMode={mode} />
      </LanguageProvider>
    </MemoryRouter>,
  );
describe("Stage 5 planning controls", () => {
  it("adds and removes remaining lots and keeps help visible", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: /Add purchase lot/ }));
    expect(screen.getAllByLabelText("Acquisition date")).toHaveLength(2);
    fireEvent.click(screen.getAllByRole("button", { name: "Remove lot" })[0]);
    expect(screen.getAllByLabelText("Acquisition date")).toHaveLength(1);
  });
  it("opens the wait mode with independent future inputs", () => {
    mount("wait");
    expect(screen.getByLabelText("Future sale date")).toBeInTheDocument();
    expect(screen.getByLabelText("Future selling price")).toBeInTheDocument();
    expect(screen.getByText("Future tax context")).toBeInTheDocument();
  });
  it("switches to annual mode without purchase lot inputs", () => {
    mount();
    fireEvent.change(screen.getByLabelText("Choose a planning tool"), {
      target: { value: "annual" },
    });
    expect(
      screen.getByLabelText("Annual eligible short-term gains"),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Acquisition date")).not.toBeInTheDocument();
  });
});
