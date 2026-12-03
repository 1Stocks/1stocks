import type { useTranslations } from "next-intl";
import type { OfferMessage } from "./buy-types";

type BuyTranslator = ReturnType<typeof useTranslations<"buyStock">>;
type ErrorTranslator = ReturnType<typeof useTranslations<"errors">>;

export function offerText(message: OfferMessage, buy: BuyTranslator, errors: ErrorTranslator) {
  switch (message.namespace) {
    case "buyStock":
      return buy(message.key);
    case "errors":
      return errors(message.key);
    default: {
      const unreachable: never = message;
      return unreachable;
    }
  }
}
