// Run from the project root: npm exec -- vitest run tests/unit/stage10-ui.test.jsx
import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { Field, Tip } from "../../src/components/FormField.jsx";

afterEach(cleanup);
function pointerEvent(target, type, pointerType) {
  const event = createEvent[type](target);
  Object.defineProperty(event, "pointerType", { value: pointerType });
  fireEvent(target, event);
}
describe("Stage 10 accessible shared fields and help", () => {
  it("preserves labels, IDs and existing descriptions when adding errors and hints", () => {
    render(
      <>
        <span id="original">Existing description</span>
        <Field label="Price" hint="Per share" error="Enter a price">
          <input id="price" aria-describedby="original" />
        </Field>
      </>,
    );
    const input = screen.getByLabelText("Price");
    expect(input).toHaveAttribute("id", "price");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "Existing description Per share Enter a price",
    );
    expect(
      input.closest(".field").querySelector(".field-feedback"),
    ).toHaveTextContent("Per share");
    expect(
      input.closest(".field").querySelector(".field-feedback"),
    ).toHaveTextContent("Enter a price");
  });
  it("opens help on keyboard focus and dismisses with Escape", () => {
    render(<Tip>Explanation</Tip>);
    const button = screen.getByRole("button", { name: "Show help" });
    const tooltip = document.getElementById(
      button.getAttribute("aria-describedby"),
    );
    expect(tooltip).toHaveAttribute("hidden");
    fireEvent.focus(button);
    expect(tooltip).not.toHaveAttribute("hidden");
    fireEvent.keyDown(button, { key: "Escape" });
    expect(tooltip).toHaveAttribute("hidden");
    fireEvent.blur(button);
  });
  it("shows help on pointer hover and allows touch toggling without submitting a form", () => {
    render(
      <form>
        <Tip>Explanation</Tip>
      </form>,
    );
    const button = screen.getByRole("button", { name: "Show help" });
    const tooltip = document.getElementById(
      button.getAttribute("aria-describedby"),
    );
    expect(button).toHaveAttribute("type", "button");
    pointerEvent(button, "pointerOver", "mouse");
    expect(tooltip).not.toHaveAttribute("hidden");
    fireEvent.keyDown(button, { key: "Escape" });
    pointerEvent(button, "pointerDown", "touch");
    fireEvent.click(button, { detail: 1 });
    expect(tooltip).not.toHaveAttribute("hidden");
    pointerEvent(button, "pointerDown", "touch");
    fireEvent.click(button, { detail: 1 });
    expect(tooltip).toHaveAttribute("hidden");
  });
});
