// Run from root: npm test or npm exec -- vitest run tests/unit/stage2-ui.test.jsx
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LanguageProvider, useLanguage } from "../../src/locales/Language.jsx";
import { Field } from "../../src/components/FormField.jsx";
import QuickCalculator from "../../src/components/QuickCalculator.jsx";
import { quickMath } from "../../src/utils/quickMath.js";
import { translate } from "../../src/locales/translate.js";
afterEach(() => {
  cleanup();
  globalThis.localStorage.clear();
});
function LanguageTest() {
  const { t, setLanguage } = useLanguage();
  return (
    <>
      <button onClick={() => setLanguage("hi")}>Hindi</button>
      <Field
        label={t("Number of shares")}
        hint="Example"
        error="Enter the number of shares as a positive whole number."
      >
        <input id="quantity" defaultValue="97" />
      </Field>
    </>
  );
}
describe("Stage 2 language and arithmetic", () => {
  it("changes labels without replacing the user's input", () => {
    render(
      <LanguageProvider>
        <LanguageTest />
      </LanguageProvider>,
    );
    fireEvent.change(screen.getByLabelText("Number of shares"), {
      target: { value: "123" },
    });
    fireEvent.click(screen.getByText("Hindi"));
    expect(
      screen.getByLabelText(translate("hi", "Number of shares")),
    ).toHaveValue("123");
    expect(
      screen.getByLabelText(translate("hi", "Number of shares")),
    ).toHaveAttribute("aria-invalid", "true");
  });
  it("uses decimal arithmetic and safely rejects invalid operations", () => {
    expect(quickMath("0.1", "0.2", "+")).toBe("0.3");
    expect(quickMath("5", "0", "÷")).toBeNull();
    expect(quickMath("1e100", "2", "+")).toBeNull();
    expect(quickMath("1", "2", "eval")).toBeNull();
    expect(quickMath("15", "100", "÷")).toBe("0.15");
  });
  it("calculates with buttons without submitting a financial form", () => {
    render(<QuickCalculator />);
    fireEvent.click(screen.getByText("Open quick calculator"));
    for (const key of ["2", "+", "3", "="])
      fireEvent.click(screen.getByRole("button", { name: key, exact: true }));
    expect(screen.getByText("5", { selector: "output" })).toBeInTheDocument();
  });
});
