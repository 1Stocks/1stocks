import assert from "node:assert/strict";
import test from "node:test";
import {
  xstocksLogoForProducts,
  xstocksTokenLogo,
} from "../src/features/buy-stock/model/stock-logo-url";

test("xStocks token symbols map to the published icon URL", () => {
  assert.equal(
    xstocksTokenLogo("AAPLx"),
    "https://xstocks-metadata.backed.fi/logos/tokens/AAPLx.png",
  );
  assert.equal(xstocksTokenLogo("AAPLon"), null);
  assert.equal(xstocksTokenLogo("AAPL"), null);
});

test("a catalog instrument uses its xStocks product icon", () => {
  assert.equal(
    xstocksLogoForProducts([
      { issuer: "ondo", symbol: "AAPLon" },
      { issuer: "xstocks", symbol: "AAPLx" },
    ]),
    "https://xstocks-metadata.backed.fi/logos/tokens/AAPLx.png",
  );
  assert.equal(xstocksLogoForProducts([{ issuer: "ondo", symbol: "AAPLon" }]), null);
});
