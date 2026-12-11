import type { IssuerToken } from "@1stocks/shared";
import type { MockAssessment } from "@/types/mock-trading.types";

type Evidence = { sourceUrl: string; verifiedAt: string; reviewer: string };
type Sourced<T> = { value: T; evidence?: Evidence };
type RatedRequirement = Sourced<{ passes: boolean; score: number }>;

export type AssessmentInput = {
  token: IssuerToken;
  costPerShare: number;
  slippage: number;
  reserve: RatedRequirement;
  rights: RatedRequirement;
  tradable: Sourced<boolean>;
};

function verified<T>(fact: Sourced<T>): T | undefined {
  const evidence = fact.evidence;
  return evidence?.sourceUrl && evidence.verifiedAt && evidence.reviewer ? fact.value : undefined;
}

export function assessIssuers(offers: AssessmentInput[]): MockAssessment {
  const candidates = offers.map((offer) => {
    const reserve = verified(offer.reserve);
    const rights = verified(offer.rights);
    const checks = {
      reserves: reserve?.passes === true,
      liquidity: offer.slippage < 0.01,
      tradability: verified(offer.tradable) === true,
      dividends: rights?.passes === true,
    };
    return {
      token: offer.token,
      costPerShare: offer.costPerShare,
      slippage: offer.slippage,
      checks,
      quality: ((reserve?.score ?? 0) + (rights?.score ?? 0)) / 2,
    };
  });
  const passing = candidates.filter(({ checks }) => Object.values(checks).every(Boolean));
  const allFail = passing.length === 0;
  const sorted = (allFail ? [...candidates] : passing).sort(
    (a, b) => a.costPerShare - b.costPerShare,
  );
  const cheapest = sorted[0];
  const near = cheapest
    ? sorted.filter((candidate) => candidate.costPerShare <= cheapest.costPerShare * 1.0005)
    : [];
  const winner = allFail ? cheapest : near.sort((a, b) => b.quality - a.quality)[0];
  return {
    candidates,
    winner: winner?.token ?? null,
    allFail,
    reason: allFail ? "allFail" : winner === cheapest ? "lowestCost" : "qualityTieBreak",
  };
}
