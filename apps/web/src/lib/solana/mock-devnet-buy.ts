import {
  address,
  appendTransactionMessageInstructions,
  compileTransaction,
  createNoopSigner,
  createTransactionMessage,
  getTransactionDecoder,
  getPublicKeyFromAddress,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  verifySignature,
  type Address,
  type Blockhash,
  type Transaction,
} from "@solana/kit";
import { getAddMemoInstruction } from "@solana-program/memo";
import {
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstruction,
  getMintToCheckedInstruction,
  getTransferCheckedInstruction,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";

export const TOKEN_2022_PROGRAM = address("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb");
export const MAX_SPL_TOKEN_AMOUNT = (1n << 64n) - 1n;

export async function buildMockDevnetPurchase(input: {
  side?: "buy" | "sell";
  owner: Address;
  operator: Address;
  idrx: Address;
  stock: { mint: Address; decimals: number };
  payment: bigint;
  output: bigint;
  id: string;
  blockhash: Blockhash;
  lastValidBlockHeight: bigint;
}) {
  const { owner, operator, idrx, stock, payment, output } = input;
  if (
    new Set([owner, operator, idrx, stock.mint]).size !== 4 ||
    payment <= 0n ||
    payment > MAX_SPL_TOKEN_AMOUNT ||
    output <= 0n ||
    output > MAX_SPL_TOKEN_AMOUNT
  ) {
    throw new Error("Invalid mock purchase");
  }
  const sell = input.side === "sell";
  const cashSender = sell ? operator : owner;
  const cashReceiver = sell ? owner : operator;
  const stockReceiver = sell ? operator : owner;
  const [cashFrom, cashTo, stockFrom, stockTo] = await Promise.all([
    findAssociatedTokenPda({ owner: cashSender, mint: idrx, tokenProgram: TOKEN_2022_PROGRAM }),
    findAssociatedTokenPda({ owner: cashReceiver, mint: idrx, tokenProgram: TOKEN_2022_PROGRAM }),
    findAssociatedTokenPda({ owner, mint: stock.mint, tokenProgram: TOKEN_PROGRAM_ADDRESS }),
    findAssociatedTokenPda({
      owner: stockReceiver,
      mint: stock.mint,
      tokenProgram: TOKEN_PROGRAM_ADDRESS,
    }),
  ]);
  const payer = createNoopSigner(operator);
  const message = setTransactionMessageLifetimeUsingBlockhash(
    { blockhash: input.blockhash, lastValidBlockHeight: input.lastValidBlockHeight },
    setTransactionMessageFeePayer(operator, createTransactionMessage({ version: 0 })),
  );
  return compileTransaction(
    appendTransactionMessageInstructions(
      [
        getCreateAssociatedTokenIdempotentInstruction({
          payer,
          ata: cashTo[0],
          owner: cashReceiver,
          mint: idrx,
          tokenProgram: TOKEN_2022_PROGRAM,
        }),
        getCreateAssociatedTokenIdempotentInstruction({
          payer,
          ata: stockTo[0],
          owner: stockReceiver,
          mint: stock.mint,
        }),
        getTransferCheckedInstruction(
          {
            source: cashFrom[0],
            destination: cashTo[0],
            mint: idrx,
            authority: createNoopSigner(cashSender),
            amount: payment,
            decimals: 2,
          },
          { programAddress: TOKEN_2022_PROGRAM },
        ),
        sell
          ? getTransferCheckedInstruction({
              source: stockFrom[0],
              destination: stockTo[0],
              mint: stock.mint,
              authority: createNoopSigner(owner),
              amount: output,
              decimals: stock.decimals,
            })
          : getMintToCheckedInstruction({
              mint: stock.mint,
              token: stockTo[0],
              mintAuthority: payer,
              amount: output,
              decimals: stock.decimals,
            }),
        getAddMemoInstruction({ memo: `1Stocks devnet ${sell ? "sell " : ""}${input.id}` }),
      ],
      message,
    ),
  );
}

export async function verifyMockDevnetBuyer(
  expected: Transaction,
  bytes: Uint8Array,
  owner: Address,
) {
  const signed = getTransactionDecoder().decode(bytes);
  const signature = signed.signatures[owner];
  if (
    signed.messageBytes.length !== expected.messageBytes.length ||
    !expected.messageBytes.every((byte, index) => byte === signed.messageBytes[index]) ||
    !signature ||
    !(await verifySignature(await getPublicKeyFromAddress(owner), signature, expected.messageBytes))
  ) {
    throw new Error("Invalid wallet signature");
  }
  return { ...expected, signatures: { ...expected.signatures, [owner]: signature } };
}
