import { z } from "zod";
import {
  isMockDepositAmount,
  mockDepositBanks,
  mockDepositMethods,
} from "@/types/mock-deposit.types";

export const mockDepositSchema = z.object({
  amountIdr: z.number().refine(isMockDepositAmount, "invalidAmount"),
  method: z.enum(mockDepositMethods),
  bank: z.enum(mockDepositBanks),
});

export type MockDepositForm = z.infer<typeof mockDepositSchema>;
