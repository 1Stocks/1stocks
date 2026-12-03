"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useLandingCalculator } from "./use-landing-calculator";

type LandingCalculatorState = ReturnType<typeof useLandingCalculator>;

const LandingCalculatorContext = createContext<LandingCalculatorState | null>(null);

export function LandingCalculatorProvider({ children }: { children: ReactNode }) {
  const value = useLandingCalculator();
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
