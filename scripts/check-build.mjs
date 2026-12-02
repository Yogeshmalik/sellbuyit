// Run after npm run build. Verify the actual deployment files, not only source HTML.
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { origin, pages } from "../src/content/pageMetadata.js";

export async function checkBuild(
  directory = "dist",
  configFile = "vercel.json",
) {
  const root = resolve(directory);
  const config = JSON.parse(await readFile(configFile, "utf8"));
  const file = async (path) => {
    assert.ok(path.startsWith("/") && !path.startsWith("//"), path);
    const target = resolve(root, `.${path}`);
    assert.ok(target.startsWith(root + sep), path);
    assert.ok((await stat(target)).isFile(), path);
    return target;
  };
  let checked = 0;
  for (const [route, page] of Object.entries(pages)) {
    const target =
      route === "/" ? "/index.html" : `/seo-pages/${route.slice(1)}.html`;
    if (route !== "/")
      assert.equal(
        config.rewrites.find((r) => r.source === route)?.destination,
        target,
        route,
      );
    const html = await readFile(await file(target), "utf8");
    assert.match(html, /<script\b[^>]*\btype=["']module["']/i, route);
    assert.ok(
      html.includes(`href="${origin + page.path}"`),
      `canonical: ${route}`,
    );
    assert.doesNotMatch(html, /(?:src|href)=["']\/src\//i, route);
    for (const match of html.matchAll(
      /<(?:script|link|img)\b[^>]*?\b(?:src|href)=["'](\/[^"'#?]+)["']/gi,
    )) {
      await file(match[1]);
    }
    checked++;
  }
  const manifest = JSON.parse(
    await readFile(await file("/manifest.webmanifest"), "utf8"),
  );
  assert.ok(Object.hasOwn(pages, manifest.start_url));
  for (const icon of manifest.icons) {
    const bytes = await readFile(await file(icon.src));
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(
      `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`,
      icon.sizes,
    );
  }
  for (const shortcut of manifest.shortcuts)
    assert.ok(Object.hasOwn(pages, shortcut.url), shortcut.url);
  const sitemap = await readFile(await file("/sitemap.xml"), "utf8");
  for (const [, page] of Object.entries(pages))
    assert.ok(sitemap.includes(`<loc>${origin + page.path}</loc>`), page.path);
  await file("/robots.txt");
  return checked;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  console.log(
    `Verified ${await checkBuild()} built route shells, static assets, manifest and sitemap.`,
  );
}
