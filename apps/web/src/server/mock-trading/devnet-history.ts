import "server-only";

import { type Address } from "@solana/kit";
import type { MockDevnetHistoryEntry } from "@/types/mock-devnet.types";
import { assertMockDevnet, mockDevnetAssets, mockDevnetRpc, rpcOptions } from "./devnet-config";

export async function readMockDevnetHistory(owner: Address): Promise<MockDevnetHistoryEntry[]> {
  const assets = mockDevnetAssets();
  if (!assets) throw new Error("Missing mock Devnet assets");
  await assertMockDevnet();
  const signatures = await mockDevnetRpc
    .getSignaturesForAddress(owner, { commitment: "confirmed", limit: 30 })
    .send(rpcOptions());
  const entries = signatures
    .filter(
      ({ err, memo }) =>
        !err &&
        /^(?:\[\d+\] )?1Stocks (?:devnet(?: sell)?|deposit demo) [a-f0-9-]{36}$/.test(memo ?? ""),
    )
    .slice(0, 10);
  const rows = await Promise.all(
    entries.map(async ({ signature, memo }) => {
      const tx = await mockDevnetRpc
        .getTransaction(signature, {
          commitment: "confirmed",
          encoding: "jsonParsed",
          maxSupportedTransactionVersion: 0,
        })
        .send(rpcOptions());
      const meta = tx?.meta;
      if (!meta || meta.err || tx.blockTime === null) return [];
      const keys = tx.transaction.message.accountKeys;
      if (
        keys[0]?.pubkey !== assets.operator ||
        !keys[0].signer ||
        !keys.some((key) => key.pubkey === owner && key.signer)
      )
        return [];
      const delta = (mint: Address) => {
        const total = (balances: typeof meta.preTokenBalances) =>
          balances?.reduce(
            (sum, item) =>
              item.owner === owner && item.mint === mint
                ? sum + BigInt(item.uiTokenAmount.amount)
                : sum,
            0n,
          ) ?? 0n;
        return total(meta.postTokenBalances) - total(meta.preTokenBalances);
      };
      const cash = delta(assets.idrx);
      const timestamp = Number(tx.blockTime) * 1_000;
      const deposit = memo?.includes("1Stocks deposit demo ");
      const sell = memo?.includes("1Stocks devnet sell ");
      const token = (Object.keys(assets.stocks) as (keyof typeof assets.stocks)[]).find((issuer) =>
        sell ? delta(assets.stocks[issuer].mint) < 0n : delta(assets.stocks[issuer].mint) > 0n,
      );
      if (deposit ? cash <= 0n || token : !token || (sell ? cash <= 0n : cash >= 0n)) return [];
      return [
        {
          id: signature,
          signature,
          type: deposit ? ("deposit" as const) : sell ? ("sell" as const) : ("buy" as const),
          token: deposit ? undefined : token,
          timestamp,
          amount: Number(deposit || sell ? cash : -cash) / 100,
          status: "filled" as const,
        },
      ];
    }),
  );
  return rows.flat();
}
