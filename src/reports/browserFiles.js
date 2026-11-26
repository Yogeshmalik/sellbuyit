// Local browser exports; no network calls, tracking, storage or third-party converter.
export function downloadFile(blob, filename) {
  const url = globalThis.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  try {
    a.click();
  } finally {
    a.remove();
    globalThis.setTimeout(() => globalThis.URL.revokeObjectURL(url), 30000);
  }
}
export async function makeCard(options) {
  const renderer = await import("./cardImage.js");
  return renderer.makeCard(options);
}
