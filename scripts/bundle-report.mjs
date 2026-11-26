// After npm run build: npm run check:bundle. No tracking or upload.
import { readdir, readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
const assets = await readdir("dist/assets", { withFileTypes: true });
const rows = [];
for (const entry of assets) {
  if (!entry.isFile() || !/\.(js|css)$/.test(entry.name)) continue;
  const file = await readFile(`dist/assets/${entry.name}`);
  rows.push({
    file: entry.name,
    bytes: file.length,
    gzipBytes: gzipSync(file).length,
  });
}
if (!rows.length)
  throw new Error("No built JS/CSS assets found. Run npm run build first.");
rows.sort((a, b) => b.gzipBytes - a.gzipBytes);
console.table(rows);
console.log(
  "Total gzip bytes (all chunks, not startup transfer):",
  rows.reduce((sum, row) => sum + row.gzipBytes, 0),
);
console.log(
  "Compare output across commits. Actual transfer size and performance depend on the hosting/browser; no user data is collected.",
);
