import type { useTranslations } from "next-intl";
import type { IssuerToken } from "@1stocks/shared";

type BuyTranslator = ReturnType<typeof useTranslations<"buyStock">>;
type ProfileField = "instrument" | "dividendTreatment" | "restriction" | "reviewRisk";

export function issuerField(token: IssuerToken, field: ProfileField, t: BuyTranslator) {
  return t(`issuerProfiles.${token}.${field}`);
}

export function reviewRisk(token: IssuerToken, t: BuyTranslator) {
  return issuerField(token, "reviewRisk", t);
}
