export type DateRangeValidationError =
  | "missingDates"
  | "endBeforeStart"
  | "futureDate";

export function validateCustomDateRange(
  from: string,
  to: string,
  todayIso = new Date().toISOString().slice(0, 10),
): { valid: true } | { valid: false; error: DateRangeValidationError } {
  if (!from.trim() || !to.trim()) {
    return { valid: false, error: "missingDates" };
  }
  const fromMs = Date.parse(from);
  const toMs = Date.parse(to);
  const todayMs = Date.parse(todayIso);

  if (Number.isNaN(fromMs) || Number.isNaN(toMs)) {
    return { valid: false, error: "missingDates" };
  }
  if (fromMs > toMs) {
    return { valid: false, error: "endBeforeStart" };
  }
  if (toMs > todayMs) {
    return { valid: false, error: "futureDate" };
  }
  return { valid: true };
}
