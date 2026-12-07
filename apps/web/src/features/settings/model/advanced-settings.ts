export const slippageOptions = ["0.5", "1.0", "2.0"] as const;

export type SlippageOption = (typeof slippageOptions)[number];

export const defaultSlippage: SlippageOption = "0.5";

export function isSlippageOption(value: string): value is SlippageOption {
  return slippageOptions.some((option) => option === value);
}

export const supportedChains = [
  { id: "bnb", name: "BNB Chain" },
  { id: "ethereum", name: "Ethereum" },
  { id: "solana", name: "Solana" },
  { id: "arbitrum", name: "Arbitrum" },
  { id: "optimism", name: "Optimism" },
  { id: "mantle", name: "Mantle" },
  { id: "ink", name: "Ink" },
  { id: "hyperevm", name: "HyperEVM" },
  { id: "monad", name: "Monad" },
  { id: "xlayer", name: "X Layer" },
  { id: "ton", name: "TON" },
  { id: "tron", name: "Tron" },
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
