export type CurrencyCode = "IDR" | "USD";

export type DateRangePreset = "24h" | "7d" | "30d" | "90d" | "1y" | "custom";

export type AssetHistoryPoint = {
  time: string;
  valueIdr: number;
  valueUsd: number;
};

export type FeaturedStock = {
  symbol: string;
  name: string;
  subtitle: string;
  priceIdr: number;
  priceUsd: number;
  change24hPct: number;
  sparkline: number[];
  href: string;
  logoUrl?: string | null;
};

export type RecentActivityType = "deposit" | "buy" | "sell" | "withdraw" | "dividend" | "earn";

export type RecentActivityItem = {
  id: string;
  type: RecentActivityType;
  title: string;
  dateLabel: string;
  statusLabel: string;
  amountLabel: string;
  isPositive?: boolean;
};

export type HomeDashboardData = {
  userName: string;
  marketStatus: "open" | "closed" | "weekend";
  accountStatus: "active" | "restricted_us_person";
  usdToIdrRate: number;
  totalAssetsIdr: number;
  pnlIdr: number;
  pnlPct: number;
  rupiahBalanceIdr: number;
  stockValueIdr: number;
  sharesHeld: number;
  sharesTicker: string;
  featuredStock: FeaturedStock;
  earnApyPct: number;
  history: AssetHistoryPoint[];
  recentActivity: RecentActivityItem[];
  isEmptyAccount?: boolean;
};
