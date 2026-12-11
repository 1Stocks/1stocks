import Link from "next/link";
import { Landmark } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Panel } from "@/components/common/product-controls";
import { Button } from "@/components/ui/button";
import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";
import { mockTradingEnabled } from "@/server/mock-trading/session";
import { MockDepositInstructions } from "./components/mock-deposit-instructions";

export async function PaymentInstructionsPage() {
  const copy = await getTranslations("simulation");
  const t = await getTranslations("product");
  const empty = (
    <div className="mx-auto grid w-full max-w-xl gap-4">
      <PageHeader title={copy("copy.payment_instructions")} backHref="/deposit" />
      <Panel title={t("noInstructions")}>
        <Landmark className="size-8 text-primary" aria-hidden />
        <p className="text-sm text-muted-foreground">{t("noInstructionsBody")}</p>
        <Button
          nativeButton={false}
          variant="outline"
          render={<Link href="/history?jenis=deposit" />}
        >
          {t("depositHistory")}
        </Button>
      </Panel>
    </div>
  );
  return mockDevnetEnabled() || mockTradingEnabled() ? (
    <MockDepositInstructions fallback={empty} />
  ) : (
    empty
  );
}
