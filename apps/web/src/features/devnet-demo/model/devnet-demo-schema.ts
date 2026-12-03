import { isAddress, type Address } from "@solana/kit";
import { z } from "zod";

export const devnetFieldErrors = [
  "recipientRequired",
  "invalidRecipient",
  "consentRequired",
] as const;

export type DevnetFieldError = (typeof devnetFieldErrors)[number];

export function isDevnetFieldError(value: string): value is DevnetFieldError {
  return devnetFieldErrors.some((key) => key === value);
}

export const devnetDemoSchema = z.object({
  recipient: z
    .string()
    .trim()
    .min(1, "recipientRequired")
    .refine((value): value is Address => isAddress(value), "invalidRecipient"),
  agreed: z.boolean().refine((value) => value, "consentRequired"),
});

export type DevnetDemoForm = z.input<typeof devnetDemoSchema>;
export type DevnetDemoValues = z.output<typeof devnetDemoSchema>;
