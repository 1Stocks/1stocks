import { z } from "zod";
import { readRupiah } from "./quote-display";

/** Whole rupiah, accepting Indonesian `50.000` and English `50,000` grouping. */
export function parseAmount(value: string) {
  return readRupiah(value, "id") ?? readRupiah(value, "en");
}

export const amountSchema = z.object({
  amount: z.string().refine((value) => parseAmount(value) !== null, { message: "invalidAmount" }),
});

export type AmountForm = z.infer<typeof amountSchema>;
