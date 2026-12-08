export const slippageOptions = ["0.5", "1.0", "2.0"] as const;

export type SlippageOption = (typeof slippageOptions)[number];

export const defaultSlippage: SlippageOption = "0.5";

export function isSlippageOption(value: string): value is SlippageOption {
  return slippageOptions.some((option) => option === value);
}

/** Sprite from the RND advanced-settings frame. Each mark is a 22px circle. */
export const chainMarkSheet = {
  src: "/settings/chain-marks.svg",
  width: 772.8,
  height: 70,
} as const;

export const supportedChains = [
  { id: "bnb", name: "BNB Chain", mark: { x: 0, y: 0 } },
  { id: "ethereum", name: "Ethereum", mark: { x: 150.2, y: 0 } },
  { id: "solana", name: "Solana", mark: { x: 300.3, y: 0 } },
  { id: "arbitrum", name: "Arbitrum", mark: { x: 450.5, y: 0 } },
  { id: "optimism", name: "Optimism", mark: { x: 600.7, y: 0 } },
  { id: "mantle", name: "Mantle", mark: { x: 750.8, y: 0 } },
  { id: "ink", name: "Ink", mark: { x: 0, y: 48 } },
  { id: "hyperevm", name: "HyperEVM", mark: { x: 150.2, y: 48 } },
  { id: "monad", name: "Monad", mark: { x: 300.3, y: 48 } },
  { id: "xlayer", name: "X Layer", mark: { x: 450.5, y: 48 } },
  { id: "ton", name: "TON", mark: { x: 600.7, y: 48 } },
  { id: "tron", name: "Tron", mark: { x: 750.8, y: 48 } },
] as const;

const chainDotClasses = [
  "bg-primary",
  "bg-info",
  "bg-success",
  "bg-warning",
  "bg-destructive",
  "bg-muted-foreground",
] as const;

export function chainDotClass(index: number) {
  return chainDotClasses[index % chainDotClasses.length] ?? "bg-muted-foreground";
}
