"use client";

import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { OfferMessage } from "../../../../model/buy-types";
import { offerText } from "../../../../model/offer-text";

export function DecisionCallout({ title, detail }: { title: OfferMessage; detail: OfferMessage }) {
  const buy = useTranslations("buyStock");
  const errors = useTranslations("errors");
  return (
    <Alert variant="highlight">
      <AlertTitle>{offerText(title, buy, errors)}</AlertTitle>
      <AlertDescription>{offerText(detail, buy, errors)}</AlertDescription>
    </Alert>
  );
}
