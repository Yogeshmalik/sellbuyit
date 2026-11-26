// Run from the project root: npm test
// Run only this file: npm exec -- vitest run tests/unit/page-ui.test.jsx
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PageLoader from "../../src/components/PageLoader.jsx";
import NotFoundPage from "../../src/pages/NotFoundPage.jsx";

afterEach(cleanup);

describe("page loading and navigation recovery", () => {
  it("exposes an accessible loading status and the existing brand mark", () => {
    const { container } = render(<PageLoader />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading page");
    expect(container.querySelector("img")).toHaveAttribute("src", "/sellbuyit-mark.svg");
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });
  it("offers links to all three calculators on the not-found page", () => {
    render(<MemoryRouter><NotFoundPage /></MemoryRouter>);
    expect(screen.getByRole("link", { name: /Stock Sale/ })).toHaveAttribute("href", "/calculator");
    expect(screen.getByRole("link", { name: /Target Profit/ })).toHaveAttribute("href", "/target-profit");
    expect(screen.getByRole("link", { name: /Maximum Buy/ })).toHaveAttribute("href", "/maximum-buy-price");
  });
});
