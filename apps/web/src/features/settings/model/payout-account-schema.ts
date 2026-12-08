import { z } from "zod";
import { payoutKinds, payoutProviders, type PayoutProviderId } from "./payout-accounts.mock";

export const payoutFieldErrors = ["providerRequired", "numberInvalid"] as const;

export type PayoutFieldError = (typeof payoutFieldErrors)[number];

export function isPayoutFieldError(value: string): value is PayoutFieldError {
  return payoutFieldErrors.some((key) => key === value);
}

const providerIds = payoutProviders.map((provider) => provider.id) as [
  PayoutProviderId,
  ...PayoutProviderId[],
];

export const payoutAccountSchema = z.object({
  kind: z.enum(payoutKinds),
  providerId: z.enum(providerIds, "providerRequired"),
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{8,20}$/, "numberInvalid"),
});

export type PayoutAccountForm = z.input<typeof payoutAccountSchema>;
export type PayoutAccountValues = z.output<typeof payoutAccountSchema>;
