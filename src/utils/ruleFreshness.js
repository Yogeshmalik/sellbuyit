// Maintenance indicator, not a certification or automatic rate update.
export const REVIEW_INTERVAL_DAYS = 90;
const day = 86400000;
function dateValue(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) &&
    new Date(time).toISOString().slice(0, 10) === value
    ? time
    : null;
}
export function indiaDate(now = new Date()) {
  return new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 10);
}
export function reviewStatus(date, today = indiaDate()) {
  const reviewed = dateValue(date),
    current = dateValue(today);
  if (reviewed === null || current === null || reviewed > current)
    return { state: "unknown", days: null };
  const days = (current - reviewed) / day;
  return { state: days >= REVIEW_INTERVAL_DAYS ? "due" : "recorded", days };
}
export function reviewRows(groups, today = indiaDate()) {
  return groups.flatMap((group) =>
    group.links.map((link) => ({
      group: group.id,
      name: link.name,
      url: link.url,
      date: link.lastVerified ?? link.reviewed ?? null,
      ...reviewStatus(link.lastVerified ?? link.reviewed, today),
    })),
  );
}
