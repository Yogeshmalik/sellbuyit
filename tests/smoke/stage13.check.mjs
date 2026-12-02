// Run from the project root: npm run test:smoke
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile, mkdir, mkdtemp, cp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  readCalculationBody,
  MAX_REQUEST_BYTES,
} from "../../server/calculators/requestBody.js";
import health from "../../api/health.js";
import { checkBuild } from "../../scripts/check-build.mjs";
import { generateSeo } from "../../scripts/build-seo.mjs";
import { pages } from "../../src/content/pageMetadata.js";
const root = new URL("../../", import.meta.url);
const read = (file) => readFile(new URL(file, root), "utf8");
test("Stage 13 accepts parsed and raw JSON identically", () => {
  const body = { broker: "zerodha", quantity: "97", buyPrice: "281.80" };
  for (const input of [
    body,
    JSON.stringify(body),
    Buffer.from(JSON.stringify(body)),
  ]) {
    const res = readCalculationBody({
      headers: { "content-type": "application/json; charset=utf-8" },
      body: input,
    });
    assert.deepEqual(res, { ok: true, body });
  }
});
test("Stage 13 rejects malformed, oversized and unsupported payloads without exposing contents", () => {
  const bad = [null, undefined, [], "[1]", "{", "secret", "123", "null"];
  for (const body of bad)
    assert.deepEqual(readCalculationBody({ body }), {
      ok: false,
      status: 400,
      message: "The request could not be read. Send valid JSON.",
    });
  for (const body of [
    "x".repeat(MAX_REQUEST_BYTES + 1),
    { x: "é".repeat(MAX_REQUEST_BYTES) },
  ])
    assert.equal(readCalculationBody({ body }).status, 413);
  assert.equal(
    readCalculationBody({ body: {}, headers: { "content-length": "20481" } })
      .status,
    413,
  );
  assert.equal(
    readCalculationBody({ body: {}, headers: { "content-length": "-1" } })
      .status,
    400,
  );
  assert.equal(
    readCalculationBody({ body: {}, headers: { "content-type": "text/plain" } })
      .status,
    415,
  );
  const circular = {};
  circular.self = circular;
  assert.equal(readCalculationBody({ body: circular }).status, 400);
  const exact = { x: "x".repeat(MAX_REQUEST_BYTES - 8) };
  assert.equal(Buffer.byteLength(JSON.stringify(exact)), MAX_REQUEST_BYTES);
  assert.equal(readCalculationBody({ body: exact }).ok, true);
});
test("Stage 13 production health responses remain non-cacheable", () => {
  for (const method of ["GET", "POST"]) {
    const headers = {};
    let status, payload;
    health(
      { method },
      {
        setHeader(k, v) {
          headers[k] = v;
        },
        status(code) {
          status = code;
          return this;
        },
        json(body) {
          payload = body;
        },
      },
    );
    assert.equal(headers["Cache-Control"], "no-store");
    assert.equal(status, method === "GET" ? 200 : 405);
    assert.equal(payload.success, method === "GET");
  }
});
test("Stage 13 Node runtime, committed lock and release workflow agree", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const lock = JSON.parse(await read("package-lock.json")).packages[""];
  assert.equal(pkg.engines.node, "24.x");
  assert.deepEqual(lock.engines, pkg.engines);
  assert.deepEqual(lock.dependencies, pkg.dependencies);
  assert.deepEqual(lock.devDependencies, pkg.devDependencies);
  const workflow = await read(".github/workflows/quality.yml");
  assert.match(workflow, /node-version: '24'/);
  assert.match(workflow, /npm ci/);
  assert.match(workflow, /npm run verify/);
  assert.match(workflow, /npm run test:browser/);
  assert.match(workflow, /npm audit/);
  assert.match(
    await read(".github/workflows/financial-source-review.yml"),
    /--strict-age/,
  );
});
test("Stage 13 deployment checker verifies metadata, icons, routes and catches missing built assets", async () => {
  const dir = await mkdtemp(join(tmpdir(), "sbi-release-"));
  try {
    await cp(new URL("public/", root), dir, { recursive: true });
    await mkdir(join(dir, "assets"));
    await writeFile(join(dir, "assets/app.js"), "// synthetic fixture only");
    await writeFile(join(dir, "assets/app.css"), "/* fixture */");
    const html = (await read("index.html"))
      .replace("/src/main.jsx", "/assets/app.js")
      .replace("/src/styles/page-loader.css", "/assets/app.css");
    await writeFile(join(dir, "index.html"), html);
    await generateSeo(dir);
    const config = new URL("vercel.json", root);
    assert.equal(await checkBuild(dir, config), Object.keys(pages).length);
    await rm(join(dir, "assets/app.js"));
    await assert.rejects(() => checkBuild(dir, config), /ENOENT/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
