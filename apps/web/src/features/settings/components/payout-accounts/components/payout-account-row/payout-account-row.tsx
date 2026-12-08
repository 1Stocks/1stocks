"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  maskAccountNumber,
  payoutLegalName,
  payoutProvider,
  type PayoutAccount,
} from "@/features/settings/model/payout-accounts.mock";
import { PayoutProviderMark } from "../payout-provider-mark";

export function PayoutAccountRow({
  account,
  onMakePrimary,
  onDelete,
}: {
  account: PayoutAccount;
  onMakePrimary: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const t = useTranslations("settings.accounts");
  const provider = payoutProvider(account.providerId);
  if (!provider) return null;

  return (
    <Item role="listitem" className="px-0">
      <ItemMedia className="size-auto">
        <PayoutProviderMark provider={provider} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="font-mono tabular-nums">
          {provider.name} {maskAccountNumber(account.accountNumber)}
        </ItemTitle>
        <ItemDescription>
          {payoutLegalName} · {t(provider.kind)}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        {account.primary ? (
          <Badge variant="brand">{t("primary")}</Badge>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onMakePrimary(account.id)}
          >
            {t("makePrimary")}
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("delete")}
          onClick={() => onDelete(account.id)}
        >
          <Trash2 aria-hidden />
        </Button>
      </ItemActions>
    </Item>
  );
}
