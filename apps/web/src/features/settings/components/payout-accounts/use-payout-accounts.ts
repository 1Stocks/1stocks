"use client";

import { useState } from "react";
import {
  appendPayoutAccount,
  mockPayoutAccounts,
  withPrimary,
  withoutAccount,
  type PayoutAccount,
} from "@/features/settings/model/payout-accounts.mock";
import type { PayoutAccountValues } from "@/features/settings/model/payout-account-schema";

export function usePayoutAccounts() {
  const [accounts, setAccounts] = useState<PayoutAccount[]>(mockPayoutAccounts);
  const [adding, setAdding] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  return {
    accounts,
    adding,
    pendingDeleteId,
    pendingDelete: accounts.find((account) => account.id === pendingDeleteId) ?? null,
    startAdd: () => setAdding(true),
    cancelAdd: () => setAdding(false),
    makePrimary: (id: string) => setAccounts((current) => withPrimary(current, id)),
    askDelete: (id: string) => setPendingDeleteId(id),
    cancelDelete: () => setPendingDeleteId(null),
    confirmDelete: () => {
      if (!pendingDeleteId) return;
      setAccounts((current) => withoutAccount(current, pendingDeleteId));
      setPendingDeleteId(null);
    },
    saveAccount: (values: PayoutAccountValues) => {
      setAccounts((current) => appendPayoutAccount(current, values));
      setAdding(false);
    },
  };
}
