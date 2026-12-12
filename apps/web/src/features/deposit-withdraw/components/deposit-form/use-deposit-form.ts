"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { createMockDeposit } from "@/services/mock-deposit.service";
import {
  maxMockDeposit,
  minMockDeposit,
  mockDepositAmounts,
  mockDepositBanks,
  type MockDepositMethod,
  type MockDepositMode,
} from "@/types/mock-deposit.types";
import { mockDepositSchema, type MockDepositForm } from "../../model/mock-deposit-schema";
import { saveDeposit } from "../../model/use-deposit-draft";

function suggestedMethod(amount: number): MockDepositMethod {
  return amount > 634_000 ? "va" : "qris";
}

export function useDepositForm(mode: MockDepositMode, initialAmount: number) {
  const router = useRouter();
  const session = useWalletSession();
  const owner = mode === "devnet" ? walletSolanaAddress(session) : undefined;
  const canDeposit = mode === "ledger" || Boolean(owner);
  const [manualMethod, setManualMethod] = useState(false);
  const { control, setValue, handleSubmit } = useForm<MockDepositForm>({
    resolver: zodResolver(mockDepositSchema),
    defaultValues: {
      amountIdr: initialAmount,
      method: suggestedMethod(initialAmount),
      bank: "BCA",
    },
  });
  const [amountIdr, method, bank] = useWatch({ control, name: ["amountIdr", "method", "bank"] });
  const valid =
    Number.isInteger(amountIdr) && amountIdr >= minMockDeposit && amountIdr <= maxMockDeposit;

  const draft = useMutation({
    mutationFn: async (data: MockDepositForm) => {
      const token =
        mode === "devnet" && session.status === "signed-in" ? await session.getAccessToken() : null;
      return createMockDeposit({ ...data, owner }, token);
    },
    onSuccess: (data) => {
      saveDeposit({ draft: data });
      router.push("/deposit/instructions");
    },
  });

  return {
    amountIdr,
    method,
    bank,
    fees: mockDepositAmounts(amountIdr, method),
    valid,
    canDeposit,
    signedIn: session.status === "signed-in",
    embeddedPending:
      session.status === "signed-in" && session.managedDevnet && session.wallet.status !== "ready"
        ? session.wallet
        : undefined,
    pending: draft.isPending,
    error: draft.error,
    submit: handleSubmit((data) => {
      if (canDeposit && !draft.isPending) draft.mutate(data);
    }),
    changeAmount: (amount: number) => {
      setValue("amountIdr", amount);
      if (!manualMethod) setValue("method", suggestedMethod(amount));
    },
    changeMethod: (values: string[]) => {
      const value = values.at(-1);
      if (value !== "qris" && value !== "va") return;
      setManualMethod(true);
      setValue("method", value);
    },
    changeBank: (value: string) => {
      const selected = mockDepositBanks.find((name) => name === value);
      if (selected) setValue("bank", selected);
    },
  };
}
