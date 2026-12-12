export const mockDepositMethods = ["qris", "va"] as const;
export const mockDepositBanks = ["BCA", "BNI", "BRI", "Mandiri"] as const;
export const minMockDeposit = 20_000;

export function isMockDepositAmount(amount: number) {
  return (
    Number.isSafeInteger(amount) && amount >= minMockDeposit && Number.isSafeInteger(amount * 100)
  );
}

export type MockDepositMethod = (typeof mockDepositMethods)[number];
export type MockDepositBank = (typeof mockDepositBanks)[number];
export type MockDepositMode = "devnet" | "ledger";

export type MockDeposit = {
  id: string;
  ticket: string;
  amountIdr: number;
  method: MockDepositMethod;
  bank?: MockDepositBank;
  expiresAt: number;
  transaction?: string;
  owner?: string;
};

export type MockDepositSettlement =
  | { status: "credited"; signature?: string }
  | { status: "submitted"; signature: string; lastValidBlockHeight: string };

export function mockDepositAmounts(amount: number, method: MockDepositMethod) {
  const gateway = method === "va" ? 4_440 : Math.round(amount * 0.007);
  const service = Math.max(1_000, Math.round(amount * 0.001));
  return { gateway, service, total: amount + gateway + service };
}
