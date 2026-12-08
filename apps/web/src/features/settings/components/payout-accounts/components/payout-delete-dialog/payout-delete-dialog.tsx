"use client";

import { useTranslations } from "next-intl";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  maskAccountNumber,
  payoutProvider,
  type PayoutAccount,
} from "@/features/settings/model/payout-accounts.mock";

export function PayoutDeleteDialog({
  account,
  onCancel,
  onConfirm,
}: {
  account: PayoutAccount | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const t = useTranslations("settings.accounts");
  const provider = account ? payoutProvider(account.providerId) : undefined;

  return (
    <AlertDialog
      open={account !== null}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {provider && account
              ? t("deleteTitle", {
                  provider: provider.name,
                  mask: maskAccountNumber(account.accountNumber),
                })
              : t("delete")}
          </AlertDialogTitle>
          <AlertDialogDescription>{t("deleteBody")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            {t("deleteAction")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
