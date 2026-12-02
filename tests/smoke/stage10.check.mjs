// Run from project root: npm run test:smoke
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const read = (path) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

test("Stage 10 uses one editable-control baseline and never disables zoom", () => {
  const css = read("src/styles/calculator-layout.css");
  assert.match(css, /--control-height:\s*46px/);
  assert.match(
    css,
    /input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\),\s*select,\s*textarea\s*\{[^}]*font-size:\s*18px/,
  );
  assert.match(css, /height:\s*var\(--control-height\)/);
  for (const name of [
    "responsive-layout",
    "calculator-experience",
    "comparison",
    "planning",
    "education",
    "trade-review",
    "reports",
  ]) {
    assert.doesNotMatch(
      read(`src/styles/${name}.css`),
      /font-size:\s*(?:16|17|18)px/,
    );
  }
  assert.doesNotMatch(
    read("index.html").match(/<meta name="viewport"[^>]*>/)[0],
    /maximum-scale|user-scalable/,
  );
});
test("Stage 10 fields keep labels and feedback in aligned rows with a fallback", () => {
  const source = read("src/components/FormField.jsx");
  const css = read("src/styles/calculator-layout.css");
  assert.match(source, /className="field-label"/);
  assert.match(source, /className="field-feedback"/);
  assert.match(source, /htmlFor=\{controlId\}/);
  assert.match(source, /aria-describedby/);
  assert.match(css, /grid-template-rows:\s*auto auto 1fr/);
  assert.match(css, /@supports\s*\(grid-template-rows:\s*subgrid\)/);
  assert.match(css, /grid-row:\s*span 3/);
});
test("Stage 10 help is hover, focus and touch accessible without clipping or submitting", () => {
  const source = read("src/components/FormField.jsx");
  const css = read("src/styles/calculator-experience.css");
  for (const prop of [
    "onPointerEnter",
    "onFocus",
    "onPointerDown",
    "onClick",
    "onBlur",
    "onPointerLeave",
  ])
    assert.ok(source.includes(prop));
  assert.match(source, /createPortal/);
  assert.match(source, /role="tooltip"/);
  assert.match(source, /event.key === "Escape"/);
  assert.match(source, /type="button"/);
  assert.match(css, /\.field-tooltip\s*\{[^}]*position:\s*fixed/);
  assert.match(css, /\.field-tooltip\[hidden\]\s*\{\s*display:\s*none/);
});
test("Stage 10 keeps accessible navigation aliases and sticky header/footer layout", () => {
  const app = read("src/App.jsx");
  const css = read("src/styles/header-footer.css");
  assert.match(app, /\["\/calculator", "Stock Sale", \["\/"\]\]/);
  assert.match(
    app,
    /\["\/trade-planning", "Trade Planning", \["\/sell-or-wait"\]\]/,
  );
  assert.match(app, /aria-current=\{current \? "page"/);
  assert.match(app, /aria-expanded=\{mobileNavOpen\}/);
  assert.match(css, /position:\s*sticky/);
  assert.match(css, /min-width:\s*1025px[\s\S]*justify-content:\s*flex-end/);
  assert.match(css, /max-width:\s*1024px[\s\S]*\.topbar__nav\.is-open/);
  assert.match(
    read("src/styles/calculator-layout.css"),
    /min-height:\s*100dvh/,
  );
});
