export type LiveActivityEvent = {
  id: string;
  nameMask: string;
  side: "buy";
  amountIdr: number | null;
  shares: string | null;
  at: string;
};

const maskPattern = /^[a-z]•{5}$/;
const sharePattern = /^\d+\.\d{4}$/;

export function parseLiveActivity(raw: string): LiveActivityEvent | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const event = value as Record<string, unknown>;
  if (typeof event.id !== "string" || event.id.length === 0) return null;
  if (typeof event.nameMask !== "string" || !maskPattern.test(event.nameMask)) return null;
  if (event.side !== "buy") return null;
  if (typeof event.at !== "string" || Number.isNaN(Date.parse(event.at))) return null;
  const amountIdr = event.amountIdr;
  const shareText = event.shares;
  const priced = typeof amountIdr === "number" && Number.isInteger(amountIdr);
  const shares = typeof shareText === "string" && sharePattern.test(shareText);
  if (priced === shares) return null;
  if (priced && typeof amountIdr === "number") {
    return {
      id: event.id,
      nameMask: event.nameMask,
      side: "buy",
      amountIdr,
      shares: null,
      at: event.at,
    };
  }
  if (typeof shareText === "string") {
    return {
      id: event.id,
      nameMask: event.nameMask,
      side: "buy",
      amountIdr: null,
      shares: shareText,
      at: event.at,
    };
  }
  return null;
}
