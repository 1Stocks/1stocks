const OPEN_MINUTE = 9 * 60 + 30;
const CLOSE_MINUTE = 16 * 60;

/** Regular US equity session, 09:30–16:00 America/New_York, Monday–Friday. */
export function isUsEquitySessionOpen(now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const weekday = read("weekday");
  if (weekday === "Sat" || weekday === "Sun") return false;
  const minutes = Number(read("hour")) * 60 + Number(read("minute"));
  if (!Number.isFinite(minutes)) return false;
  return minutes >= OPEN_MINUTE && minutes < CLOSE_MINUTE;
}
