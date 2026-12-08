type BrandLogo = {
  name: string;
  file: string;
  width: number;
  height: number;
  lightBackground?: boolean;
};

export const brandLogos = {
  apple: { name: "Apple", file: "apple.svg", width: 814, height: 1000, lightBackground: true },
  bca: { name: "BCA", file: "bca.svg", width: 64, height: 20 },
  binance: { name: "Binance", file: "binance.svg", width: 632, height: 127 },
  bni: { name: "BNI", file: "bni.svg", width: 200, height: 58, lightBackground: true },
  bri: { name: "BRI", file: "bri.png", width: 190, height: 72 },
  google: { name: "Google", file: "google.png", width: 200, height: 204 },
  gopay: { name: "GoPay", file: "gopay.webp", width: 175, height: 39, lightBackground: true },
  idrx: { name: "IDRX", file: "idrx.png", width: 728, height: 280 },
  mandiri: { name: "Mandiri", file: "mandiri.svg", width: 170, height: 50, lightBackground: true },
  mastercard: { name: "Mastercard", file: "mastercard.svg", width: 1000, height: 618 },
  ondo: { name: "Ondo Finance", file: "ondo.svg", width: 95, height: 28, lightBackground: true },
  ovo: { name: "OVO", file: "ovo.svg", width: 77, height: 24, lightBackground: true },
  qris: { name: "QRIS", file: "qris.svg", width: 130, height: 49, lightBackground: true },
  solana: { name: "Solana", file: "solana.svg", width: 101, height: 88 },
  usdc: { name: "USDC", file: "usdc.svg", width: 96, height: 96 },
  usdt: { name: "USDT", file: "usdt.svg", width: 800, height: 800 },
  visa: { name: "Visa", file: "visa.svg", width: 1000, height: 325, lightBackground: true },
  xstocks: { name: "xStocks", file: "xstocks.svg", width: 581, height: 162 },
} satisfies Record<string, BrandLogo>;

export type LandingBrand = keyof typeof brandLogos;

export function describeBrands(brands: readonly LandingBrand[]) {
  return brands.map((brand) => brandLogos[brand].name).join(", ");
}
