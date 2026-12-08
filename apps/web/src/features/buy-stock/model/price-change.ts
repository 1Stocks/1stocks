const DEFAULT_BPS = 50;

function quotedHundredths(idrxPerToken: string): bigint | null {
  if (!/^\d+(?:\.\d{1,2})?$/.test(idrxPerToken)) return null;
  const [whole, fraction = ""] = idrxPerToken.split(".");
  const hundredths = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
  return hundredths > 0n ? hundredths : null;
}

/** True when a fresh quote price differs from the reference price by more than `bps`. */
export function referencePriceDiverged(
  referenceIdr: number | null,
  idrxPerToken: string,
  bps = DEFAULT_BPS,
): boolean {
  if (referenceIdr === null || !Number.isInteger(referenceIdr) || referenceIdr <= 0) return false;
  const quoted = quotedHundredths(idrxPerToken);
  if (quoted === null) return false;
  const reference = BigInt(referenceIdr) * 100n;
  const diff = reference > quoted ? reference - quoted : quoted - reference;
  return diff * 10_000n > reference * BigInt(bps);
}
