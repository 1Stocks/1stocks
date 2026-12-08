"use client";

import { Plus } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ItemGroup } from "@/components/ui/item";
import { AddAccountForm } from "./components/add-account-form";
import { PayoutAccountRow } from "./components/payout-account-row";
import { PayoutDeleteDialog } from "./components/payout-delete-dialog";
import { usePayoutAccounts } from "./use-payout-accounts";

export function PayoutAccounts() {
  const t = useTranslations("settings.accounts");
  const book = usePayoutAccounts();

  return (
    <div className="flex flex-col gap-4">
      {!book.adding ? (
        <Card>
          {book.accounts.length === 0 ? null : (
            <CardHeader>
              <CardTitle className="text-lg font-semibold">{t("title")}</CardTitle>
              <CardAction>
                <Button type="button" size="sm" onClick={book.startAdd}>
                  <Plus aria-hidden />
                  {t("add")}
                </Button>
              </CardAction>
            </CardHeader>
          )}
          <CardContent className="grid gap-4">
            {book.accounts.length === 0 ? (
              <Empty className="border-0">
                <EmptyHeader>
                  <EmptyMedia>
                    <Image src="/app-ui/mascot-empty.png" alt="" width={72} height={72} />
                  </EmptyMedia>
                  <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
                  <EmptyDescription>{t("emptyBody")}</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button type="button" onClick={book.startAdd}>
                    {t("addAccount")}
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              <ItemGroup className="gap-0">
                {book.accounts.map((account) => (
                  <PayoutAccountRow
                    key={account.id}
                    account={account}
                    onMakePrimary={book.makePrimary}
                    onDelete={book.askDelete}
                  />
                ))}
              </ItemGroup>
            )}
          </CardContent>
          <PayoutDeleteDialog
            account={book.pendingDelete}
            onCancel={book.cancelDelete}
            onConfirm={book.confirmDelete}
          />
        </Card>
      ) : (
        <AddAccountForm onCancel={book.cancelAdd} onSave={book.saveAccount} />
      )}

      {book.accounts.length === 0 ? null : (
        <p className="text-sm text-muted-foreground">{t("withdrawNote")}</p>
      )}
    </div>
  );
}
