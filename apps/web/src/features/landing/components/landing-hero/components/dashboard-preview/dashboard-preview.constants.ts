export const demoStocks = [
  {
    symbol: "AAPL",
    name: "Apple",
    price: 5_857_470,
    cap: 52.4e12,
    volume: 142.8e9,
    change: 0.0091,
  },
  {
    symbol: "TSLA",
    name: "Tesla",
    price: 7_562_938,
    cap: 19.8e12,
    volume: 218.4e9,
    change: 0.0214,
  },
  {
    symbol: "NVDA",
    name: "NVIDIA",
    price: 2_556_465,
    cap: 56.1e12,
    volume: 310.2e9,
    change: 0.0168,
  },
] as const;

export const demoSides = ["sell", "buy"] as const;
export const demoAmounts = [1_000_000, 5_000_000] as const;
