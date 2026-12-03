import type { useTranslations } from "next-intl";
import type { BuyToken } from "@1stocks/shared";

type BuyTranslator = ReturnType<typeof useTranslations<"buyStock">>;
type ProfileField = "instrument" | "dividendTreatment" | "restriction";

export function issuerField(token: BuyToken, field: ProfileField, t: BuyTranslator) {
  switch (token) {
    case "AAPLx":
      switch (field) {
        case "instrument":
          return t("issuerProfiles.AAPLx.instrument");
        case "dividendTreatment":
          return t("issuerProfiles.AAPLx.dividendTreatment");
        case "restriction":
          return t("issuerProfiles.AAPLx.restriction");
        default: {
          const unreachable: never = field;
          return unreachable;
        }
      }
    case "AAPLon":
      switch (field) {
        case "instrument":
          return t("issuerProfiles.AAPLon.instrument");
        case "dividendTreatment":
          return t("issuerProfiles.AAPLon.dividendTreatment");
        case "restriction":
          return t("issuerProfiles.AAPLon.restriction");
        default: {
          const unreachable: never = field;
          return unreachable;
        }
      }
    default: {
      const unreachable: never = token;
      return unreachable;
    }
  }
}

export function reviewRisk(token: BuyToken, t: BuyTranslator) {
  switch (token) {
    case "AAPLx":
      return t("issuerProfiles.AAPLx.reviewRisk");
    case "AAPLon":
      return t("issuerProfiles.AAPLon.reviewRisk");
    default: {
      const unreachable: never = token;
      return unreachable;
    }
  }
}
