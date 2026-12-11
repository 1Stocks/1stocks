"use client";

import { useEffect, useRef, useState } from "react";
import { useSignTransaction, useWallets } from "@privy-io/react-auth/solana";
import {
  getBase58Encoder,
  getPublicKeyFromAddress,
  getSignatureFromTransaction,
  getTransactionEncoder,
  signatureBytes,
  verifySignature,
  type Address,
} from "@solana/kit";
import type { WalletSession } from "@/features/account/model/use-wallet-session";
import { HttpError } from "@/lib/http-client";
import { buildDemoBuy, verifyDemoBuySignature } from "@/lib/solana/devnet-buy";
import { prepareDemoBuy } from "@/services/devnet-buy.service";
import { submitTransfer } from "@/features/devnet-demo/model/devnet-transfer";
import type { Review } from "../../model/buy-types";
import {
  buyReceipts,
  saveBuyReceipt,
  reconcileBuy,
  type DemoBuyReceipt,
} from "@/lib/solana/demo-buy-receipts";

import type { DemoBuyConfig } from "@/types/devnet-buy";
export function useDevnetBuy(
  buyer: Address,
  session: Extract<WalletSession, { status: "signed-in" }>,
  review: Review,
  config: DemoBuyConfig,
) {
  const { wallets } = useWallets();
  const { signTransaction } = useSignTransaction();
  const wallet = wallets.find((w) => w.address === buyer);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<
    "preflight" | "expired" | "unavailable" | "wallet" | "pending" | "notSent" | null
  >(null);
  const [receipt, setReceipt] = useState<DemoBuyReceipt | null>(null);
  const running = useRef(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const { quote, set } = review;
  async function buy() {
    const token = quote.token;
    if (running.current || !wallet || receipt || token === "AAPLB") return;
    running.current = true;
    setBusy(true);
    setProblem(null);
    try {
      await navigator.locks.request(
        "1stocks-devnet-buy:" + buyer,
        { ifAvailable: true },
        async (lock) => {
          if (!lock) {
            setProblem("pending");
            return;
          }
          for (const old of buyReceipts(buyer).filter(
            (r) => r.status === "pending" || r.quoteId === quote.quoteId,
          )) {
            const updated = await reconcileBuy(buyer, old);
            if (
              updated.status === "pending" ||
              (updated.status === "confirmed" && updated.quoteId === quote.quoteId)
            ) {
              setReceipt(updated);
              return;
            }
          }
          if (Date.parse(quote.expiresAt) <= Date.now()) {
            setProblem("expired");
            return;
          }
          const access = await session.getAccessToken();
          if (!access) {
            setProblem("wallet");
            return;
          }
          const offer = await prepareDemoBuy(
            {
              buyer,
              amount: set.amount,
              token,
              quoteId: quote.quoteId,
              output: quote.output.amountAtomic,
            },
            access,
          );
          if (
            offer.inventory !== config.inventory ||
            offer.fundingMint !== config.fundingMint ||
            offer.stockMint !== config.stockMint
          )
            throw new Error("Unexpected demo assets");
          const unsigned = await buildDemoBuy(
            {
              ...config,
              buyer,
              payment: BigInt(set.amount) * 100n,
              received: BigInt(quote.output.amountAtomic),
              stockDecimals: quote.output.decimals,
            },
            {
              blockhash: offer.blockhash,
              lastValidBlockHeight: BigInt(offer.lastValidBlockHeight),
            },
          );
          const sig = signatureBytes(getBase58Encoder().encode(offer.inventorySignature));
          if (
            !(await verifySignature(
              await getPublicKeyFromAddress(config.inventory),
              sig,
              unsigned.messageBytes,
            ))
          )
            throw new Error("Invalid inventory signature");
          const partial = {
            ...unsigned,
            signatures: { ...unsigned.signatures, [config.inventory]: sig },
          };
          const expires = Math.min(Date.parse(offer.expiresAt), Date.parse(quote.expiresAt));
          if (!(expires > Date.now())) {
            setProblem("expired");
            return;
          }
          if (!active.current) return;
          const { signedTransaction } = await signTransaction({
            transaction: new Uint8Array(getTransactionEncoder().encode(partial)),
            wallet,
            chain: "solana:devnet",
            options: { uiOptions: { showWalletUIs: true } },
          });
          const complete = await verifyDemoBuySignature(
            unsigned,
            signedTransaction,
            buyer,
            config.inventory,
            sig,
          );
          if (!(expires > Date.now())) {
            setProblem("expired");
            return;
          }
          const record: DemoBuyReceipt = {
            quoteId: quote.quoteId,
            signature: getSignatureFromTransaction(complete),
            lastHeight: offer.lastValidBlockHeight,
            amount: set.amount,
            token: quote.token,
            output: quote.output.amountAtomic,
            timestamp: Date.now(),
            status: "pending",
          };
          if (!active.current) return;
          saveBuyReceipt(buyer, record);
          setReceipt(record);
          try {
            await submitTransfer(new Uint8Array(getTransactionEncoder().encode(complete)));
            setReceipt(await reconcileBuy(buyer, record));
          } catch {
            /* The signature is saved before sending. Its chain status can be checked again. */
          }
        },
      );
    } catch (error) {
      setProblem(
        error instanceof HttpError
          ? error.code === "QUOTE_CHANGED"
            ? "expired"
            : error.code === "PREFLIGHT_FAILED"
              ? "preflight"
              : "unavailable"
          : "notSent",
      );
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  async function recheck() {
    if (!receipt || busy) return;
    setBusy(true);
    try {
      setReceipt(await reconcileBuy(buyer, receipt));
      setProblem(null);
    } catch {
      setProblem("pending");
    } finally {
      setBusy(false);
    }
  }
  return { wallet, busy, problem, receipt, buy, recheck };
}
