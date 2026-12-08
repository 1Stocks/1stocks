export const helpFaqKeys = [
  "whatIsToken",
  "whyThreeApples",
  "howWeChoose",
  "dividends",
  "whenToTrade",
  "recoveryPhrase",
  "moveTokens",
  "whyNotUs",
  "whatIsEarn",
  "fees",
] as const;

export type HelpFaqKey = (typeof helpFaqKeys)[number];
