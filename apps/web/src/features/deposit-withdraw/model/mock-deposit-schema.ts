import { z } from "zod";
import {
  maxMockDeposit,
  minMockDeposit,
  mockDepositBanks,
  mockDepositMethods,
} from "@/types/mock-deposit.types";

export const mockDepositSchema = z.object({
  amountIdr: z
    .number()
    .int("invalidAmount")
    .min(minMockDeposit, "invalidAmount")
    .max(maxMockDeposit, "invalidAmount"),
  method: z.enum(mockDepositMethods),
  bank: z.enum(mockDepositBanks),
});

export type MockDepositForm = z.infer<typeof mockDepositSchema>;
