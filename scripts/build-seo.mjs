// Run automatically after vite build; no runtime dependency, API calls or private data.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { origin, pages } from "../src/content/pageMetadata.js";
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function replaceRequired(html, pattern, replacement) {
  if (!pattern.test(html))
    throw new Error(`Expected HTML metadata not found: ${pattern}`);
  return html.replace(pattern, () => replacement);
}
export function renderMetadata(html, page) {
  let out = replaceRequired(
    html,
    /<title>[^<]*<\/title>/i,
    `<title>${esc(page.title)}</title>`,
  );
  for (const [key, value] of Object.entries({
    description: page.description,
    "og:title": page.title,
    "og:description": page.description,
    "og:url": origin + page.path,
    "twitter:title": page.title,
    "twitter:description": page.description,
  })) {
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = replaceRequired(
      out,
      new RegExp(
        `<meta\\s+(?:name|property)=["']${escapedKey}["']\\s+content=["'][^"']*["']\\s*/?>`,
        "i",
      ),
      `<meta ${key.startsWith("og:") ? "property" : "name"}="${key}" content="${esc(value)}">`,
    );
  }
  out = replaceRequired(
    out,
    /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="canonical" href="${esc(origin + page.path)}">`,
  );
  return out;
}
export async function generateSeo(directory = "dist") {
  const html = await readFile(resolve(directory, "index.html"), "utf8");
  const folder = resolve(directory, "seo-pages");
  await mkdir(folder, { recursive: true });
  for (const [path, page] of Object.entries(pages)) {
    if (path === "/") continue;
    if (!/^\/[a-z-]+$/.test(path)) throw new Error(`Unsupported route ${path}`);
    await writeFile(
      resolve(folder, `${path.slice(1)}.html`),
      renderMetadata(html, page),
    );
  }
  console.log(
    `Generated ${Object.keys(pages).length - 1} route-specific HTML metadata shells.`,
  );
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
)
  await generateSeo();
