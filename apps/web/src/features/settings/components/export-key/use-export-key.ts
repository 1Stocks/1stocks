"use client";

import { useReducer } from "react";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import {
  exportKeyReducer,
  initialExportKeyState,
  type ExportKeyAction,
} from "@/features/settings/model/export-key";

export function useExportKey() {
  const session = useWalletSession();
  const [state, dispatch] = useReducer(exportKeyReducer, initialExportKeyState);

  async function openPartner(success: ExportKeyAction) {
    if (session.status !== "signed-in") {
      dispatch({ type: "partner-failed" });
      return;
    }
    dispatch({ type: "partner-start" });
    try {
      await session.exportWallet();
      dispatch(success);
    } catch {
      dispatch({ type: "partner-failed" });
    }
  }

  return {
    state,
    email: session.status === "signed-in" ? session.google?.email : undefined,
    toggleOffline: () => dispatch({ type: "toggle-offline" }),
    toggleRisk: () => dispatch({ type: "toggle-risk" }),
    continue: () => dispatch({ type: "continue" }),
    confirm: () => void openPartner({ type: "verified" }),
    show: () => void openPartner({ type: "revealed" }),
    hide: () => dispatch({ type: "hide" }),
    copy: () => void openPartner({ type: "copied" }),
  };
}
