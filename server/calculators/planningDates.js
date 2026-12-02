// Date-only values: calendar anniversaries, not milliseconds or browser time zones.
export function validDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return false;
  const time = Date.parse(date);
  return (
    Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date
  );
}
export function firstLongTermDate(date) {
  if (!validDate(date)) throw new Error("Choose a valid acquisition date.");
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
