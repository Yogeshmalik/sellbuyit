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
function wrapped(ctx, text, x, y, width, lineHeight, maxLines = 5) {
  let line = "",
    lines = 0;
  for (const word of String(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
      lines++;
      line = word;
      if (lines >= maxLines - 1) {
        ctx.fillText("…", x, y);
        return y + lineHeight;
      }
    } else line = next;
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}
export async function makeCard({ title, metrics, time, t }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 850 + metrics.length * 190;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("Image export is unavailable in this browser.");
  c.fillStyle = "#0b0f14";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = "#14222b";
  c.fillRect(40, 40, 920, canvas.height - 80);
  c.font = "bold 65px system-ui, sans-serif";
  c.fillStyle = "#f5f8fa";
  c.fillText("Sell", 80, 145);
  const w = c.measureText("Sell").width;
  c.fillStyle = "#13d18a";
  c.fillText("Buy", 80 + w, 145);
  const w2 = c.measureText("Buy").width;
  c.fillStyle = "#f5f8fa";
  c.fillText("It", 80 + w + w2, 145);
  c.font = "bold 43px system-ui, sans-serif";
  let y = wrapped(c, title, 80, 240, 840, 55, 3) + 22;
  for (const [label, value] of metrics) {
    c.font = "30px system-ui, sans-serif";
    c.fillStyle = "#becbd3";
    y = wrapped(c, label, 80, y, 840, 37, 2);
    c.font = "bold 49px system-ui, sans-serif";
    c.fillStyle = /^(₹-|-₹)/.test(String(value)) ? "#ff9c9c" : "#6ee7b7";
    y = wrapped(c, value, 80, y + 15, 840, 58, 2) + 25;
  }
  c.font = "28px system-ui, sans-serif";
  c.fillStyle = "#becbd3";
  y = Math.max(y + 30, canvas.height - 230);
  y = wrapped(c, t("Estimate. Not investment advice."), 80, y, 840, 36, 3);
  c.font = "24px system-ui, sans-serif";
  c.fillText(time.label, 80, y + 20);
  c.fillText("sellbuyit.vercel.app", 80, y + 60);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Image export is unavailable in this browser.")),
      "image/png",
    ),
  );
}
