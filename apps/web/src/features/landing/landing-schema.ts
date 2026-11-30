import { z } from "zod";
import { estimateSample } from "./sample-estimate";

/** Accepts Indonesian `250.000` and English `250,000` grouping, plus plain digits. */
export const landingAmountSchema = z.object({
  amount: z
    .string()
    .refine(
      (value) => estimateSample(value, "id") !== null || estimateSample(value, "en") !== null,
      { message: "landing.calculator.invalidAmount" },
    ),
});

export type LandingAmountValues = z.infer<typeof landingAmountSchema>;
