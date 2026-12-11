const tokenLogos = "https://xstocks-metadata.backed.fi/logos/tokens/";

/** Official xStocks token icon. The symbol is the catalog token, such as AAPLx. */
export function xstocksTokenLogo(symbol: string) {
  const token = symbol.trim();
  if (!/^[A-Za-z0-9]+x$/.test(token)) return null;
  return `${tokenLogos}${token}.png`;
}

export function xstocksLogoForProducts(products: { issuer: string; symbol: string }[]) {
  const product = products.find((item) => item.issuer === "xstocks");
  return product ? xstocksTokenLogo(product.symbol) : null;
}
