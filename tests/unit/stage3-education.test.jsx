// Run from root: npm test or npm exec -- vitest run tests/unit/stage3-education.test.jsx
import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EducationPage from "../../src/pages/EducationPage.jsx";
import { LanguageProvider } from "../../src/locales/Language.jsx";
import { faqs, charges, local } from "../../src/content/education.js";
import { translate } from "../../src/locales/translate.js";
import { sourceGroups } from "../../src/content/educationSources.js";
afterEach(() => {
  cleanup();
  globalThis.localStorage.clear();
});
function show(kind, path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageProvider>
        <EducationPage kind={kind} />
      </LanguageProvider>
    </MemoryRouter>,
  );
}
describe("Stage 3 educational pages", () => {
  it("links to all calculators, filters the glossary and explains the worked example", () => {
    show("guide", "/how-it-works");
    for (const path of ["/calculator", "/target-profit", "/maximum-buy-price"])
      expect(
        screen
          .getAllByRole("link", { name: /open calculator/i })
          .some((link) => link.getAttribute("href") === path),
      ).toBe(true);
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(charges.length + 1);
    fireEvent.change(screen.getByLabelText("Search charges"), {
      target: { value: "stamp duty" },
    });
    expect(within(table).getAllByRole("row")).toHaveLength(2);
    fireEvent.click(screen.getByText("Try an example"));
    fireEvent.click(screen.getByRole("button", { name: "₹150" }));
    expect(screen.getByText("Correct.")).toBeInTheDocument();
    expect(screen.getByText(/₹1,160 − ₹1,010 = ₹150/)).toBeInTheDocument();
  });
  it("searches FAQs, shows no results and clears the search", () => {
    show("faq", "/faq");
    expect(screen.getByText("Questions found: 15 / 15")).toBeInTheDocument();
    const search = screen.getByLabelText("Search questions");
    fireEvent.change(search, { target: { value: "FIFO" } });
    expect(
      screen.getByText(faqs.find((f) => f.id === "fifo").q[0]),
    ).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "not-a-real-query-xyz" } });
    expect(
      screen.getByText("No matching questions. Try a different word."),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByText("Questions found: 15 / 15")).toBeInTheDocument();
  });
  it("renders Hindi FAQ content using the stored language", () => {
    globalThis.localStorage.setItem("sellbuyit.language.v1", "hi");
    show("faq", "/faq");
    expect(
      screen.getByRole("heading", { name: translate("hi", "FAQs") }),
    ).toBeInTheDocument();
    expect(screen.getByText(local("hi", faqs[0].q))).toBeInTheDocument();
  });
  it("displays official links and inherited rule review dates", () => {
    show("sources", "/sources#exchange");
    const bse = sourceGroups
      .find((g) => g.id === "exchange")
      .links.find((l) => l.name.startsWith("BSE"));
    expect(
      screen.getByRole("link", { name: /BSE - equity master circular/ }),
    ).toHaveAttribute("href", bse.url);
    expect(screen.getByText(bse.lastVerified)).toBeInTheDocument();
    expect(
      screen.getByText("BSE exceptions remain unresolved."),
    ).toBeInTheDocument();
  });
  it("states API processing and legal review limitations", () => {
    show("privacy", "/privacy");
    expect(
      screen.getByText(/same-origin API hosted on Vercel/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/No-store is not a guarantee of zero logging/),
    ).toBeInTheDocument();
  });
});
