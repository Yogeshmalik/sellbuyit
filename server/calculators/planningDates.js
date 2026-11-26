// Date-only values: calendar anniversaries, not milliseconds or browser time zones.
export function firstLongTermDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  const last = new Date(Date.UTC(year + 1, month, 0)).getUTCDate();
  return new Date(Date.UTC(year + 1, month - 1, Math.min(day, last) + 1))
    .toISOString()
    .slice(0, 10);
}
export function taxYear(date) {
  const [year, month] = date.split("-").map(Number);
  return month >= 4 ? year : year - 1;
}
// Stable sort: equal credit dates retain supplied sequence.
export function fifoOrder(lots) {
  return lots
    .map((lot, index) => ({ ...lot, index }))
    .sort(
      (a, b) => a.creditDate.localeCompare(b.creditDate) || a.index - b.index,
    );
}
