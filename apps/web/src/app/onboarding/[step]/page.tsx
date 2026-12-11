import { notFound } from "next/navigation";
import { OnboardingPage } from "@/features/onboarding";
import type { OnboardingStep } from "@/features/onboarding/onboarding-page";

const steps = ["location", "setup", "identity", "profile", "us-status", "risks"] as const;

function isStep(value: string): value is OnboardingStep {
  return steps.some((step) => step === value);
}

export default async function OnboardingRoute({ params }: { params: Promise<{ step: string }> }) {
  const { step } = await params;
  if (!isStep(step)) notFound();
  return <OnboardingPage step={step} />;
}
