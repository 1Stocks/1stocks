import { z } from "zod";
import { SHARE_UNITS } from "../earn.constants";

export function earnAmountUnits(input: string) {
  const value = input.trim().replace(",", ".");
  if (!/^\d{0,8}(?:\.\d{0,8})?$/.test(value)) return 0;
  const [whole, fraction = ""] = value.split(".");
  const units = Number(whole) * SHARE_UNITS + Number(fraction.padEnd(8, "0"));
  return Number.isSafeInteger(units) ? units : 0;
}

export function earnAmountIssue(
  units: number,
  minimum: number,
  maximum: number,
): "invalidAmount" | "minimumAmount" | "overAmount" | undefined {
  if (units <= 0) return "invalidAmount";
  if (units < minimum) return "minimumAmount";
  if (units > maximum) return "overAmount";
}

export function earnAmountSchema(minimum: number, maximum: number) {
  return z.object({
    amount: z
      .string()
      .transform(earnAmountUnits)
      .superRefine((units, context) => {
        const issue = earnAmountIssue(units, minimum, maximum);
        if (issue) context.addIssue({ code: "custom", message: issue });
      }),
  });
}
