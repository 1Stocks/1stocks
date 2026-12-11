import { sharesToIdr } from "./trade-amount";

export type HoldingFigures = {
  costIdr: number | null;
  valueIdr: number | null;
  gainIdr: number | null;
  gainPct: number | null;
};

export function holdingFigures(input: {
  shares: string;
  averagePriceIdr: number | null;
  listedValueIdr: number;
  currentPriceIdr: number | null;
}): HoldingFigures {
  const costIdr =
    input.averagePriceIdr === null ? null : sharesToIdr(input.shares, input.averagePriceIdr);
  const marked =
    input.currentPriceIdr === null ? null : sharesToIdr(input.shares, input.currentPriceIdr);
  const listed = Number.isSafeInteger(input.listedValueIdr) ? input.listedValueIdr : null;
  const valueIdr = marked ?? listed;
  if (costIdr === null || valueIdr === null) {
    return { costIdr, valueIdr, gainIdr: null, gainPct: null };
  }
  const gainIdr = valueIdr - costIdr;
  const gainPct = costIdr > 0 ? (gainIdr / costIdr) * 100 : null;
  return { costIdr, valueIdr, gainIdr, gainPct };
}
