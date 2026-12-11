import "server-only";

import {
  appendTransactionMessageInstructions,
  assertIsFullySignedTransaction,
  compileTransaction,
  createKeyPairFromBytes,
  createNoopSigner,
  createTransactionMessage,
  getAddressFromPublicKey,
  getBase64Encoder,
  partiallySignTransaction,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  type Address,
  type Blockhash,
} from "@solana/kit";
import { getAddMemoInstruction } from "@solana-program/memo";
import {
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstruction,
  getMintToCheckedInstruction,
} from "@solana-program/token";
import { TOKEN_2022_PROGRAM, verifyMockDevnetBuyer } from "@/lib/solana/mock-devnet-buy";
import { assertMockDevnet } from "./devnet-config";
import { submitDevnetTransaction } from "./submit-devnet-transaction";

export type DepositTransaction = {
  id: string;
  amountIdr: number;
  idrx: Address;
  owner: Address;
  operator: Address;
  blockhash: Blockhash;
  lastValidBlockHeight: string;
};

export async function depositWireTransaction(details: DepositTransaction) {
  const { amountIdr, idrx, operator, owner, blockhash, lastValidBlockHeight } = details;
  const [account] = await findAssociatedTokenPda({
    owner,
    mint: idrx,
    tokenProgram: TOKEN_2022_PROGRAM,
  });
  const payer = createNoopSigner(operator);
  const message = setTransactionMessageLifetimeUsingBlockhash(
    { blockhash, lastValidBlockHeight: BigInt(lastValidBlockHeight) },
    setTransactionMessageFeePayer(operator, createTransactionMessage({ version: 0 })),
  );
  return compileTransaction(
    appendTransactionMessageInstructions(
      [
        getCreateAssociatedTokenIdempotentInstruction({
          payer,
          ata: account,
          owner,
          mint: idrx,
          tokenProgram: TOKEN_2022_PROGRAM,
        }),
        getMintToCheckedInstruction(
          {
            mint: idrx,
            token: account,
            mintAuthority: payer,
            amount: BigInt(amountIdr) * 100n,
            decimals: 2,
          },
          { programAddress: TOKEN_2022_PROGRAM },
        ),
        getAddMemoInstruction({
          memo: `1Stocks deposit demo ${details.id}`,
          signers: [createNoopSigner(owner)],
        }),
      ],
      message,
    ),
  );
}

export async function submitDepositTransaction(
  details: DepositTransaction,
  signed: string,
  secret: string,
  expiresAt: number,
) {
  await assertMockDevnet();
  const unsigned = await depositWireTransaction(details);
  const buyer = await verifyMockDevnetBuyer(
    unsigned,
    new Uint8Array(getBase64Encoder().encode(signed)),
    details.owner,
  ).catch(() => null);
  if (!buyer) return { code: "INVALID_SIGNATURE" as const };
  const operator = await createKeyPairFromBytes(Uint8Array.from(JSON.parse(secret)));
  if ((await getAddressFromPublicKey(operator.publicKey)) !== details.operator) {
    throw new Error("Mock deposit operator does not match");
  }
  const transaction = await partiallySignTransaction([operator], buyer);
  assertIsFullySignedTransaction(transaction);
  if (Date.now() >= expiresAt) return { code: "DEPOSIT_EXPIRED" as const };
  const submission = await submitDevnetTransaction(transaction);
  if ("code" in submission) return submission;
  return {
    status: "submitted" as const,
    signature: submission.signature,
    lastValidBlockHeight: details.lastValidBlockHeight,
  };
}
