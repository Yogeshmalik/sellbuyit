// Run from the project root: npm run test:smoke
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const read = (path) => readFile(new URL(`../../${path}`, import.meta.url), "utf8");

test("CI pins a compatible Linux runner and uses Node-24 actions", async () => {
  for (const name of ["quality.yml", "financial-source-review.yml"]) {
    const workflow = await read(`.github/workflows/${name}`);
    // An intentional runner upgrade must also review the Playwright pin.
    assert.match(workflow, /^\s*runs-on:\s*(['"]?)ubuntu-24\.04\1\s*$/m, name);
    assert.match(workflow, /uses:\s*actions\/checkout@v6\b/, name);
    assert.match(workflow, /uses:\s*actions\/setup-node@v6\b/, name);
    assert.match(workflow, /^\s*node-version:\s*(['"]?)24\1\s*$/m, name);
    assert.match(workflow, /persist-credentials:\s*false\b/, name);
    assert.match(workflow, /contents:\s*read\b/, name);
  }
});

test("CI retains all three browser engines and the full release checks", async () => {
  const workflow = await read(".github/workflows/quality.yml");
  assert.match(workflow, /playwright@1\.56\.1\b/);
  assert.match(workflow, /playwright install --with-deps chromium firefox webkit/);
  assert.match(workflow, /npm ci\b/);
  assert.match(workflow, /npm run verify\b/);
  assert.match(workflow, /npm audit --audit-level=high\b/);
  assert.match(workflow, /npm run test:browser\b/);
});
