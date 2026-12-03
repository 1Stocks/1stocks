"use client";

import { useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { requestErrorMessage } from "../../model/offer-logic";
import { offerText } from "../../model/offer-text";
import type { QuoteProblem } from "../../model/buy-types";

export function RequestError({ problem }: { problem: QuoteProblem | null }) {
  const buy = useTranslations("buyStock");
  const errors = useTranslations("errors");
  if (!problem) return null;
  return (
    <Alert variant="destructive">
      <AlertDescription>{offerText(requestErrorMessage(problem), buy, errors)}</AlertDescription>
    </Alert>
  );
}
