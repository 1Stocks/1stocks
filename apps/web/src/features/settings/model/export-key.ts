export type ExportKeyState = {
  step: "warning" | "verify" | "ready";
  storedOffline: boolean;
  understoodRisk: boolean;
  pending: boolean;
  verifyFailed: boolean;
  revealed: boolean;
  copied: boolean;
  partnerFailed: boolean;
};

export const initialExportKeyState: ExportKeyState = {
  step: "warning",
  storedOffline: false,
  understoodRisk: false,
  pending: false,
  verifyFailed: false,
  revealed: false,
  copied: false,
  partnerFailed: false,
};

export type ExportKeyAction =
  | { type: "toggle-offline" }
  | { type: "toggle-risk" }
  | { type: "continue" }
  | { type: "partner-start" }
  | { type: "partner-failed" }
  | { type: "verified" }
  | { type: "revealed" }
  | { type: "hide" }
  | { type: "copied" };

export function canContinueExport(state: ExportKeyState) {
  return state.storedOffline && state.understoodRisk && !state.pending;
}

export function exportKeyReducer(state: ExportKeyState, action: ExportKeyAction): ExportKeyState {
  switch (action.type) {
    case "toggle-offline":
      return { ...state, storedOffline: !state.storedOffline };
    case "toggle-risk":
      return { ...state, understoodRisk: !state.understoodRisk };
    case "continue":
      if (!state.storedOffline || !state.understoodRisk) return state;
      return { ...state, step: "verify", verifyFailed: false, partnerFailed: false };
    case "partner-start":
      return { ...state, pending: true, verifyFailed: false, partnerFailed: false };
    case "partner-failed":
      if (state.step === "ready") return { ...state, pending: false, partnerFailed: true };
      return { ...state, pending: false, verifyFailed: true };
    case "verified":
      return {
        ...state,
        step: "ready",
        pending: false,
        verifyFailed: false,
        revealed: false,
        copied: false,
        partnerFailed: false,
      };
    case "revealed":
      return { ...state, pending: false, revealed: true, partnerFailed: false };
    case "hide":
      return { ...state, revealed: false };
    case "copied":
      return { ...state, pending: false, copied: true, partnerFailed: false };
    default: {
      const unreachable: never = action;
      return unreachable;
    }
  }
}
