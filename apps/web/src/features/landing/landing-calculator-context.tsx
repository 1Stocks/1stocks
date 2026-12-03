"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useLanding } from "./use-landing";

type LandingCalculatorState = ReturnType<typeof useLanding>;

const LandingCalculatorContext = createContext<LandingCalculatorState | null>(null);

export function LandingCalculatorProvider({ children }: { children: ReactNode }) {
  const value = useLanding();
  return (
    <LandingCalculatorContext.Provider value={value}>{children}</LandingCalculatorContext.Provider>
  );
}

export function useLandingCalculatorState() {
  const value = useContext(LandingCalculatorContext);
  if (!value) {
    throw new Error("useLandingCalculatorState must be used within LandingCalculatorProvider");
  }
  return value;
}
