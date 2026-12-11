import "server-only";
import type { Address } from "@solana/kit";
import {
  fetchAllMaybeToken,
  findAssociatedTokenPda,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";
import { TOKEN_2022_PROGRAM } from "@/lib/solana/mock-devnet-buy";
import type { MockDevnetWallet } from "@/types/mock-devnet.types";
import type { TradingProfile } from "@/types/trading-profile.types";
import { assertMockDevnet, mockDevnetAssets, mockDevnetRpc, rpcOptions } from "./devnet-config";
import { mockQuoteProvider } from "./quote-provider";

export async function readMockDevnetWallet(owner: Address): Promise<MockDevnetWallet> {
  const config = mockDevnetAssets();
  if (!config) throw new Error("Missing mock devnet assets");
  await assertMockDevnet();
  const market = mockQuoteProvider.market(new Date(), true);
  const assets = [
    { mint: config.idrx, program: TOKEN_2022_PROGRAM },
    ...market.issuers.map(({ token }) => ({
      mint: config.stocks[token].mint,
      program: TOKEN_PROGRAM_ADDRESS,
    })),
  ];
  const accounts = await Promise.all(
    assets.map(
      async ({ mint, program }) =>
        (await findAssociatedTokenPda({ owner, mint, tokenProgram: program }))[0],
    ),
  );
  const balances = (
    await fetchAllMaybeToken(mockDevnetRpc, accounts, {
      commitment: "confirmed",
      ...rpcOptions(),
    })
  ).map((account, i) => {
    if (!account.exists) return 0n;
    if (
      account.programAddress !== assets[i].program ||
      account.data.owner !== owner ||
      account.data.mint !== assets[i].mint
    )
      throw new Error("Unexpected mock devnet token account");
    return account.data.amount;
  });
  return {
    balanceAtomic: balances[0].toString(),
    holdings: market.issuers.flatMap((issuer, i) => {
      const amount = balances[i + 1];
      if (amount === 0n) return [];
      const { decimals } = config.stocks[issuer.token];
      const tokens = Number(amount) / 10 ** decimals;
      return [
        {
          token: issuer.token,
          amountAtomic: amount.toString(),
          decimals,
          shares: tokens * issuer.multiplier,
          valueIdrx: tokens * issuer.bid * market.fx,
        },
      ];
    }),
  };
}

export function profileWithDevnetWallet(
  profile: TradingProfile,
  wallet?: MockDevnetWallet,
): TradingProfile {
  const positions = profile.ticker === "AAPL" ? (wallet?.holdings ?? []) : [];
  return {
    ...profile,
    mockDevnet: true,
    balanceIdr: Number(wallet?.balanceAtomic ?? "0") / 100,
    holdingsShares: positions.reduce((total, row) => total + row.shares, 0).toFixed(8),
    history: [],
    holdings: positions.map(({ token, shares, valueIdrx }) => ({
      id: token,
      ticker: profile.ticker,
      token,
      shares: shares.toFixed(8),
      averagePriceIdr: null,
      valueIdr: valueIdrx,
    })),
  };
}
