import { z } from "zod";
import type { Method, Payout } from "./simulation-types";

export const banks = ["BCA", "BNI", "BRI", "Mandiri"];
export const wallets = ["DANA", "GoPay", "OVO"];

export const payoutSchema = z.object({
  kind: z.enum(["bank", "ewallet"]),
  prov: z.string().min(1),
  no: z.string().regex(/^\d{8,16}$/, "payoutNumber"),
});

export const depositMinimum = 20_000;
export const withdrawalFee = (payout: Pick<Payout, "kind"> | null | undefined) =>
  payout?.kind === "ewallet" ? 1_000 : 2_500;

export function depositFees(amount: number, method: Method) {
  const gateway = method === "qris" ? Math.round(amount * 0.007) : 4_440;
  const platform = amount ? Math.max(1_000, Math.round(amount * 0.001)) : 0;
  return { gateway, platform, total: amount ? amount + gateway + platform : 0 };
}
