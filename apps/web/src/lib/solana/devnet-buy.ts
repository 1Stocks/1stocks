import {
  assertIsFullySignedTransaction,
  getTransactionDecoder,
  getPublicKeyFromAddress,
  verifySignature,
  type Transaction,
  type SignatureBytes,
  appendTransactionMessageInstructions,
  compileTransaction,
  createNoopSigner,
  createTransactionMessage,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  type Address,
  type Blockhash,
} from "@solana/kit";
import {
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstruction,
  getTransferCheckedInstruction,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";

export type DemoBuyTerms = {
  buyer: Address;
  inventory: Address;
  fundingMint: Address;
  stockMint: Address;
  payment: bigint;
  received: bigint;
  stockDecimals: number;
};

export async function buildDemoBuy(
  terms: DemoBuyTerms,
  lifetime: { blockhash: Blockhash; lastValidBlockHeight: bigint },
) {
  const { buyer, inventory, fundingMint, stockMint, payment, received, stockDecimals } = terms;
  const max = (1n << 64n) - 1n;
  if (
    new Set([buyer, inventory, fundingMint, stockMint]).size !== 4 ||
    payment <= 0n ||
    received <= 0n ||
    payment > max ||
    received > max ||
    ![8, 9].includes(stockDecimals)
  )
    throw new Error("Invalid demo order");
  const ata = async (owner: Address, mint: Address) =>
    (await findAssociatedTokenPda({ owner, mint, tokenProgram: TOKEN_PROGRAM_ADDRESS }))[0];
  const [cashFrom, cashTo, stockFrom, stockTo] = await Promise.all([
    ata(buyer, fundingMint),
    ata(inventory, fundingMint),
    ata(inventory, stockMint),
    ata(buyer, stockMint),
  ]);
  const message = setTransactionMessageLifetimeUsingBlockhash(
    lifetime,
    setTransactionMessageFeePayer(buyer, createTransactionMessage({ version: 0 })),
  );
  return compileTransaction(
    appendTransactionMessageInstructions(
      [
        getCreateAssociatedTokenIdempotentInstruction({
          payer: createNoopSigner(buyer),
          ata: stockTo,
          owner: buyer,
          mint: stockMint,
        }),
        getTransferCheckedInstruction({
          source: cashFrom,
          destination: cashTo,
          mint: fundingMint,
          authority: createNoopSigner(buyer),
          amount: payment,
          decimals: 2,
        }),
        getTransferCheckedInstruction({
          source: stockFrom,
          destination: stockTo,
          mint: stockMint,
          authority: createNoopSigner(inventory),
          amount: received,
          decimals: stockDecimals,
        }),
      ],
      message,
    ),
  );
}

export async function verifyDemoBuySignature(
  unsigned: Transaction,
  signedTransaction: Uint8Array,
  buyer: Address,
  inventory: Address,
  sig: SignatureBytes,
) {
  const signed = getTransactionDecoder().decode(signedTransaction);
  if (
    signed.messageBytes.length !== unsigned.messageBytes.length ||
    !unsigned.messageBytes.every((b, i) => signed.messageBytes[i] === b)
  )
    throw new Error("Changed transaction");
  const complete: Transaction = {
    ...signed,
    signatures: { ...signed.signatures, [inventory]: sig },
  };
  assertIsFullySignedTransaction(complete);
  if (
    !(await verifySignature(
      await getPublicKeyFromAddress(buyer),
      complete.signatures[buyer]!,
      unsigned.messageBytes,
    ))
  )
    throw new Error("Invalid buyer signature");
  return complete;
}
