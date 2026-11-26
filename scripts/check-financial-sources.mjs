// Run: npm run check:rules; optional online check: npm run check:rules -- --links
// Read-only. No rate, date or source is changed by this command.
import { sourceGroups } from "../src/content/educationSources.js";
import {
  reviewRows,
  indiaDate,
  REVIEW_INTERVAL_DAYS,
} from "../src/utils/ruleFreshness.js";
const args = process.argv.slice(2);
const today = indiaDate();
const rows = reviewRows(sourceGroups, today);
let invalid = 0,
  due = 0,
  unknown = 0;
console.log(
  `Rule review inventory - ${today} IST - review reminder: ${REVIEW_INTERVAL_DAYS} days`,
);
for (const row of rows) {
  let validUrl = false;
  try {
    const url = new URL(row.url);
    validUrl = url.protocol === "https:" && !url.username && !url.password;
  } catch {
    /* invalid URL */
  }
  if (!validUrl || !row.name) {
    invalid++;
    console.error("Invalid source metadata:", row.group, row.name);
    continue;
  }
  if (row.state === "due") due++;
  if (row.state === "unknown") unknown++;
  console.log(
    `${row.state.toUpperCase()} ${row.date ?? "no date"} | ${row.name} | ${row.url}`,
  );
}
console.log(
  `${rows.length} references; ${due} due; ${unknown} missing, future-dated or invalid review dates; ${invalid} invalid source records.`,
);
if (args.includes("--links")) {
  const urls = [...new Set(rows.map((row) => row.url))].filter((value) => {
    try {
      const u = new URL(value);
      return u.protocol === "https:" && !u.username && !u.password;
    } catch {
      return false;
    }
  });
  // Check in small groups to limit traffic. Blocking/rate limits do not prove a source is wrong.
  for (let offset = 0; offset < urls.length; offset += 3) {
    await Promise.all(
      urls.slice(offset, offset + 3).map(async (url) => {
        try {
          const response = await fetch(url, {
            method: "GET",
            signal: AbortSignal.timeout(10000),
            redirect: "follow",
            headers: { "User-Agent": "SellBuyIt-source-review/1.0" },
          });
          await response.body?.cancel();
          console.log(
            `${response.ok ? "REACHABLE" : "MANUAL CHECK"} HTTP ${response.status} ${url}`,
          );
        } catch {
          console.log(`MANUAL CHECK network/timeout ${url}`);
        }
      }),
    );
  }
}
console.log(
  "A recorded review date or reachable link does not establish that a rate is current. Read the official source and obtain human approval before any changes.",
);
if (invalid || (args.includes("--strict-age") && (due || unknown)))
  process.exitCode = 1;
